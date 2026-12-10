import mongoose from "mongoose";
import Assignment from "../models/Assignment.js";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import Submission from "../models/Submission.js";
import asyncHandler from "../utils/asyncHandler.js";
import { canManageCourse } from "../utils/access.js";
import { removeSubmissionFiles } from "../utils/file.js";
import { notifyUsers } from "../utils/notify.js";
import { logAudit } from "../utils/logAudit.js";

const checkId = (id, res, label = "ID") => {
    if (!mongoose.isValidObjectId(id)) {
        res.status(400);
        throw new Error(`${label} không hợp lệ`);
    }
};

// Lấy bài tập kèm khóa học, báo lỗi nếu không tồn tại
const loadAssignment = async (id, res) => {
    checkId(id, res, "ID bài tập");
    const assignment = await Assignment.findById(id);
    if (!assignment) {
        res.status(404);
        throw new Error("Không tìm thấy bài tập");
    }
    const course = await Course.findById(assignment.course);
    if (!course) {
        res.status(404);
        throw new Error("Không tìm thấy khóa học của bài tập");
    }
    return { assignment, course };
};

// Gắn trạng thái bài nộp của sinh viên vào từng bài tập
const attachMySubmissions = async (assignments, studentId) => {
    const submissions = await Submission.find({
        student: studentId,
        assignment: { $in: assignments.map((a) => a._id) },
    })
        .select("assignment status score gradedAt updatedAt")
        .lean();

    const map = new Map(submissions.map((s) => [s.assignment.toString(), s]));
    return assignments.map((a) => ({ ...a, mySubmission: map.get(a._id.toString()) || null }));
};

// POST /api/assignments  (chủ khóa học)
export const createAssignment = asyncHandler(async (req, res) => {
    const { courseId, title, description, dueDate, maxScore } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
        res.status(404);
        throw new Error("Không tìm thấy khóa học");
    }
    if (!canManageCourse(course, req.user)) {
        res.status(403);
        throw new Error("Bạn không có quyền với khóa học này");
    }

    const assignment = await Assignment.create({
        course: course._id,
        title,
        description,
        dueDate,
        maxScore,
    });

    const enrollments = await Enrollment.find({ course: course._id }).select("student").lean();
    await notifyUsers(
        enrollments.map((e) => e.student),
        {
            type: "assignment",
            title: `Bài tập mới: ${title}`,
            message: `${course.title} · hạn nộp ${new Date(assignment.dueDate).toLocaleString("vi-VN")}`,
            link: `/student/assignments/${assignment._id}`,
        }
    );

    res.status(201).json({ success: true, data: assignment });
});

// GET /api/assignments/course/:courseId
export const getCourseAssignments = asyncHandler(async (req, res) => {
    checkId(req.params.courseId, res, "ID khóa học");

    const course = await Course.findById(req.params.courseId).lean();
    if (!course) {
        res.status(404);
        throw new Error("Không tìm thấy khóa học");
    }

    const canManage = canManageCourse(course, req.user);
    if (!canManage) {
        const enrolled = await Enrollment.exists({ student: req.user._id, course: course._id });
        if (!enrolled) {
            res.status(403);
            throw new Error("Bạn chưa ghi danh khóa học này");
        }
    }

    let assignments = await Assignment.find({ course: course._id }).sort({ dueDate: 1 }).lean();

    if (canManage) {
        // Giáo viên: kèm số bài đã nộp và đã chấm
        const stats = await Submission.aggregate([
            { $match: { assignment: { $in: assignments.map((a) => a._id) } } },
            {
                $group: {
                    _id: "$assignment",
                    total: { $sum: 1 },
                    graded: { $sum: { $cond: [{ $eq: ["$status", "graded"] }, 1, 0] } },
                },
            },
        ]);
        const map = new Map(stats.map((s) => [s._id.toString(), s]));
        assignments = assignments.map((a) => {
            const s = map.get(a._id.toString());
            return { ...a, submissionCount: s?.total || 0, gradedCount: s?.graded || 0 };
        });
    } else {
        assignments = await attachMySubmissions(assignments, req.user._id);
    }

    res.json({ success: true, data: assignments });
});

// GET /api/assignments/my  (student) - bài tập của tất cả khóa học đã ghi danh
export const getMyAssignments = asyncHandler(async (req, res) => {
    const enrollments = await Enrollment.find({ student: req.user._id }).select("course").lean();
    const courseIds = enrollments.map((e) => e.course);

    const assignments = await Assignment.find({ course: { $in: courseIds } })
        .populate("course", "title")
        .sort({ dueDate: 1 })
        .lean();

    res.json({
        success: true,
        data: await attachMySubmissions(assignments, req.user._id),
    });
});

// GET /api/assignments/:id
export const getAssignmentById = asyncHandler(async (req, res) => {
    const { assignment, course } = await loadAssignment(req.params.id, res);

    if (!canManageCourse(course, req.user)) {
        const enrolled = await Enrollment.exists({ student: req.user._id, course: course._id });
        if (!enrolled) {
            res.status(403);
            throw new Error("Bạn chưa ghi danh khóa học này");
        }
    }

    const data = assignment.toObject();
    data.course = { _id: course._id, title: course.title };
    res.json({ success: true, data });
});

// PUT /api/assignments/:id  (chủ khóa học hoặc admin)
export const updateAssignment = asyncHandler(async (req, res) => {
    const { assignment, course } = await loadAssignment(req.params.id, res);

    if (!canManageCourse(course, req.user)) {
        res.status(403);
        throw new Error("Bạn không có quyền với bài tập này");
    }

    const { title, description, dueDate, maxScore } = req.body;

    if (maxScore !== undefined) {
        const higher = await Submission.exists({
            assignment: assignment._id,
            score: { $gt: maxScore },
        });
        if (higher) {
            res.status(400);
            throw new Error("Đã có bài được chấm điểm cao hơn thang điểm mới");
        }
        assignment.maxScore = maxScore;
    }
    if (title !== undefined) assignment.title = title;
    if (description !== undefined) assignment.description = description;
    if (dueDate !== undefined) assignment.dueDate = dueDate;

    await assignment.save();
    res.json({ success: true, data: assignment });
});

// DELETE /api/assignments/:id  (chủ khóa học hoặc admin)
export const deleteAssignment = asyncHandler(async (req, res) => {
    const { assignment, course } = await loadAssignment(req.params.id, res);

    if (!canManageCourse(course, req.user)) {
        res.status(403);
        throw new Error("Bạn không có quyền với bài tập này");
    }

    await removeSubmissionFiles({ assignment: assignment._id });
    await Submission.deleteMany({ assignment: assignment._id });
    await assignment.deleteOne();

    await logAudit(req, "assignment.deleted", {
        targetType: "assignment",
        targetId: assignment._id,
        targetLabel: assignment.title,
        details: `Khóa học: ${course.title}`,
    });

    res.json({ success: true, message: "Đã xóa bài tập" });
});