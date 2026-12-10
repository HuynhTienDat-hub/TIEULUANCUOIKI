import mongoose from "mongoose";
import Question from "../models/Question.js";
import Answer from "../models/Answer.js";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import asyncHandler from "../utils/asyncHandler.js";
import { canManageCourse } from "../utils/access.js";
import { notifyUsers } from "../utils/notify.js";
import { refreshQuestionStats } from "../utils/cleanup.js";

const AUTHOR_FIELDS = "fullName avatar role";

const checkId = (id, res, label = "ID") => {
    if (!mongoose.isValidObjectId(id)) {
        res.status(400);
        throw new Error(`${label} không hợp lệ`);
    }
};

// Chỉ chủ khóa học, admin hoặc sinh viên đã ghi danh mới vào được phần hỏi đáp
const loadCourseAccess = async (courseId, user, res) => {
    checkId(courseId, res, "ID khóa học");
    const course = await Course.findById(courseId);
    if (!course) {
        res.status(404);
        throw new Error("Không tìm thấy khóa học");
    }

    const canManage = canManageCourse(course, user);
    if (!canManage) {
        const enrolled = await Enrollment.exists({ student: user._id, course: course._id });
        if (!enrolled) {
            res.status(403);
            throw new Error("Bạn chưa ghi danh khóa học này");
        }
    }
    return { course, canManage };
};

// Link mở đúng chỗ theo người nhận thông báo
const linkFor = (recipientId, course, lessonId) =>
    String(recipientId) === String(course.teacher)
        ? `/teacher/courses/${course._id}/questions`
        : `/student/courses/${course._id}/learn?lesson=${lessonId}`;

const loadQuestion = async (id, res) => {
    checkId(id, res, "ID câu hỏi");
    const question = await Question.findById(id);
    if (!question) {
        res.status(404);
        throw new Error("Không tìm thấy câu hỏi");
    }
    return question;
};

const loadAnswerContext = async (id, res) => {
    checkId(id, res, "ID câu trả lời");
    const answer = await Answer.findById(id);
    if (!answer) {
        res.status(404);
        throw new Error("Không tìm thấy câu trả lời");
    }
    const [question, course] = await Promise.all([
        Question.findById(answer.question),
        Course.findById(answer.course),
    ]);
    if (!question || !course) {
        res.status(404);
        throw new Error("Không tìm thấy câu hỏi hoặc khóa học");
    }
    return { answer, question, course };
};

// GET /api/questions/course/:courseId?lessonId=&status=unanswered|resolved
export const getCourseQuestions = asyncHandler(async (req, res) => {
    const { course } = await loadCourseAccess(req.params.courseId, req.user, res);
    const { lessonId, status } = req.query;

    const filter = { course: course._id };
    if (lessonId) {
        checkId(lessonId, res, "ID bài học");
        filter.lessonId = lessonId;
    }
    if (status === "unanswered") filter.answerCount = 0;
    if (status === "resolved") filter.resolved = true;

    const questions = await Question.find(filter)
        .populate("author", AUTHOR_FIELDS)
        .sort({ createdAt: -1 })
        .limit(50)
        .lean();

    const answers = await Answer.find({ question: { $in: questions.map((q) => q._id) } })
        .populate("author", AUTHOR_FIELDS)
        .sort({ createdAt: 1 })
        .lean();

    const byQuestion = new Map();
    for (const a of answers) {
        const key = String(a.question);
        if (!byQuestion.has(key)) byQuestion.set(key, []);
        byQuestion.get(key).push(a);
    }

    const lessonTitles = new Map(course.lessons.map((l) => [String(l._id), l.title]));

    res.json({
        success: true,
        data: questions.map((q) => ({
            ...q,
            lessonTitle: lessonTitles.get(String(q.lessonId)) || "Bài học đã bị xóa",
            answers: byQuestion.get(String(q._id)) || [],
        })),
    });
});

// POST /api/questions  { courseId, lessonId, content }  (student)
export const createQuestion = asyncHandler(async (req, res) => {
    const { courseId, lessonId, content } = req.body;
    const { course } = await loadCourseAccess(courseId, req.user, res);

    const lesson = course.lessons.id(lessonId);
    if (!lesson) {
        res.status(404);
        throw new Error("Không tìm thấy bài học");
    }

    const question = await Question.create({
        course: course._id,
        lessonId: lesson._id,
        author: req.user._id,
        content,
    });

    await notifyUsers([course.teacher], {
        type: "question",
        title: "Câu hỏi mới trong lớp",
        message: `${req.user.fullName} hỏi ở bài "${lesson.title}"`,
        link: linkFor(course.teacher, course, lesson._id),
    });

    await question.populate("author", AUTHOR_FIELDS);
    res.status(201).json({
        success: true,
        data: { ...question.toObject(), lessonTitle: lesson.title, answers: [] },
    });
});

// DELETE /api/questions/:id  (người hỏi hoặc chủ khóa học/admin)
export const deleteQuestion = asyncHandler(async (req, res) => {
    const question = await loadQuestion(req.params.id, res);
    const course = await Course.findById(question.course);

    const isAuthor = String(question.author) === String(req.user._id);
    if (!isAuthor && !(course && canManageCourse(course, req.user))) {
        res.status(403);
        throw new Error("Bạn không có quyền xóa câu hỏi này");
    }

    await Answer.deleteMany({ question: question._id });
    await question.deleteOne();
    res.json({ success: true, message: "Đã xóa câu hỏi" });
});

// POST /api/questions/:id/answers  { content }
export const createAnswer = asyncHandler(async (req, res) => {
    const question = await loadQuestion(req.params.id, res);
    const { course } = await loadCourseAccess(question.course, req.user, res);

    const answer = await Answer.create({
        question: question._id,
        course: course._id,
        author: req.user._id,
        content: req.body.content,
    });
    const stats = await refreshQuestionStats(question._id);

    const preview = `${req.user.fullName}: ${answer.content.slice(0, 100)}`;
    const me = String(req.user._id);

    // Báo cho người hỏi, và cho giảng viên nếu người trả lời là sinh viên khác
    if (String(question.author) !== me) {
        await notifyUsers([question.author], {
            type: "answer",
            title: "Câu hỏi của bạn có câu trả lời mới",
            message: preview,
            link: linkFor(question.author, course, question.lessonId),
        });
    }
    if (String(course.teacher) !== me && String(course.teacher) !== String(question.author)) {
        await notifyUsers([course.teacher], {
            type: "answer",
            title: "Có câu trả lời mới trong phần hỏi đáp",
            message: preview,
            link: linkFor(course.teacher, course, question.lessonId),
        });
    }

    await answer.populate("author", AUTHOR_FIELDS);
    res.status(201).json({ success: true, data: answer, question: stats });
});

// DELETE /api/answers/:id  (người viết hoặc chủ khóa học/admin)
export const deleteAnswer = asyncHandler(async (req, res) => {
    const { answer, course } = await loadAnswerContext(req.params.id, res);

    const isAuthor = String(answer.author) === String(req.user._id);
    if (!isAuthor && !canManageCourse(course, req.user)) {
        res.status(403);
        throw new Error("Bạn không có quyền xóa câu trả lời này");
    }

    await answer.deleteOne();
    const stats = await refreshQuestionStats(answer.question);
    res.json({ success: true, question: stats });
});

// PATCH /api/answers/:id/accept  { accepted }  (người hỏi hoặc chủ khóa học/admin)
export const acceptAnswer = asyncHandler(async (req, res) => {
    const { answer, question, course } = await loadAnswerContext(req.params.id, res);

    const isAsker = String(question.author) === String(req.user._id);
    if (!isAsker && !canManageCourse(course, req.user)) {
        res.status(403);
        throw new Error("Bạn không có quyền chọn câu trả lời đúng");
    }

    const accepted = req.body.accepted !== false;

    // Mỗi câu hỏi chỉ có một câu trả lời đúng
    if (accepted) {
        await Answer.updateMany({ question: question._id, _id: { $ne: answer._id } }, { accepted: false });
    }
    await Answer.updateOne({ _id: answer._id }, { accepted });
    const stats = await refreshQuestionStats(question._id);

    if (accepted && String(answer.author) !== String(req.user._id)) {
        await notifyUsers([answer.author], {
            type: "answer",
            title: "Câu trả lời của bạn được chọn là đúng",
            message: question.content.slice(0, 100),
            link: linkFor(answer.author, course, question.lessonId),
        });
    }

    res.json({ success: true, acceptedAnswerId: accepted ? answer._id : null, question: stats });
});