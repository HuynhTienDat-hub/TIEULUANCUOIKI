import mongoose from "mongoose";
import Enrollment from "../models/Enrollment.js";
import Course from "../models/Course.js";
import User from "../models/User.js";
import Assignment from "../models/Assignment.js";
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

// Tiến trình (%) tính theo các bài học còn tồn tại trong khóa học
const calcProgress = (lessons, completedLessons) => {
    if (!lessons.length) return 0;
    const validIds = new Set(lessons.map((l) => l._id.toString()));
    const done = new Set(
        completedLessons.map((id) => id.toString()).filter((id) => validIds.has(id))
    ).size;
    return Math.round((done / lessons.length) * 100);
};

const formatEnrollment = (enrollment) => {
    const { lessons = [], ...course } = enrollment.course;
    return {
        _id: enrollment._id,
        enrolledAt: enrollment.createdAt,
        completedLessons: enrollment.completedLessons,
        totalLessons: lessons.length,
        progress: calcProgress(lessons, enrollment.completedLessons),
        course,
    };
};

const populateCourse = {
    path: "course",
    select: "title code semester thumbnail status lessons category teacher",
    populate: [
        { path: "category", select: "name" },
        { path: "teacher", select: "fullName" },
    ],
};

// POST /api/enrollments  { "courseId": "..." }  (student)
export const enroll = asyncHandler(async (req, res) => {
    const { courseId } = req.body;

    const course = await Course.findById(courseId);
    if (!course || course.status !== "published") {
        res.status(404);
        throw new Error("Không tìm thấy khóa học");
    }

    if (!course.allowSelfEnroll) {
        res.status(403);
        throw new Error(
            "Khóa học này không mở ghi danh tự do. Vui lòng liên hệ giảng viên để được thêm vào lớp"
        );
    }

    if (course.capacity) {
        const enrolledCount = await Enrollment.countDocuments({ course: course._id });
        if (enrolledCount >= course.capacity) {
            res.status(400);
            throw new Error("Lớp đã đủ sĩ số");
        }
    }

    try {
        const enrollment = await Enrollment.create({
            student: req.user._id,
            course: course._id,
        });
        res.status(201).json({
            success: true,
            message: "Ghi danh thành công",
            data: enrollment,
        });
    } catch (err) {
        if (err.code === 11000) {
            res.status(400);
            throw new Error("Bạn đã ghi danh khóa học này rồi");
        }
        throw err;
    }
});

// GET /api/enrollments/my  (student)
export const getMyEnrollments = asyncHandler(async (req, res) => {
    const enrollments = await Enrollment.find({ student: req.user._id })
        .populate(populateCourse)
        .sort({ createdAt: -1 })
        .lean();

    res.json({
        success: true,
        data: enrollments.filter((e) => e.course).map(formatEnrollment),
    });
});

// GET /api/enrollments/my/:courseId  (student) - trạng thái ghi danh của 1 khóa học
export const getMyEnrollment = asyncHandler(async (req, res) => {
    checkId(req.params.courseId, res, "ID khóa học");

    const enrollment = await Enrollment.findOne({
        student: req.user._id,
        course: req.params.courseId,
    })
        .populate(populateCourse)
        .lean();

    if (!enrollment || !enrollment.course) {
        res.status(404);
        throw new Error("Bạn chưa ghi danh khóa học này");
    }

    res.json({ success: true, data: formatEnrollment(enrollment) });
});

// GET /api/enrollments/course/:courseId  (chủ khóa học hoặc admin)
export const getCourseStudents = asyncHandler(async (req, res) => {
    checkId(req.params.courseId, res, "ID khóa học");

    const course = await Course.findById(req.params.courseId).lean();
    if (!course) {
        res.status(404);
        throw new Error("Không tìm thấy khóa học");
    }

    const isOwner = course.teacher.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
        res.status(403);
        throw new Error("Bạn không có quyền với khóa học này");
    }

    const enrollments = await Enrollment.find({ course: course._id })
        .populate("student", "fullName email avatar isActive userCode")
        .sort({ createdAt: -1 })
        .lean();

    res.json({
        success: true,
        data: enrollments.map((e) => ({
            _id: e._id,
            student: e.student,
            enrolledAt: e.createdAt,
            progress: calcProgress(course.lessons, e.completedLessons),
        })),
    });
});

// PATCH /api/enrollments/:courseId/lessons/:lessonId  { "completed": true }  (student)
export const setLessonCompleted = asyncHandler(async (req, res) => {
    const { courseId, lessonId } = req.params;
    checkId(courseId, res, "ID khóa học");
    checkId(lessonId, res, "ID bài học");

    const enrollment = await Enrollment.findOne({
        student: req.user._id,
        course: courseId,
    });
    if (!enrollment) {
        res.status(403);
        throw new Error("Bạn chưa ghi danh khóa học này");
    }

    const course = await Course.findById(courseId);
    if (!course || !course.lessons.id(lessonId)) {
        res.status(404);
        throw new Error("Không tìm thấy bài học");
    }

    const completed = req.body.completed !== false;
    const doneSet = new Set(enrollment.completedLessons.map((id) => id.toString()));
    if (completed) doneSet.add(lessonId);
    else doneSet.delete(lessonId);

    enrollment.completedLessons = [...doneSet];
    enrollment.progress = calcProgress(course.lessons, enrollment.completedLessons);
    await enrollment.save();

    res.json({
        success: true,
        data: {
            completedLessons: enrollment.completedLessons,
            totalLessons: course.lessons.length,
            progress: enrollment.progress,
        },
    });
});

const loadManagedCourse = async (courseId, user, res) => {
    checkId(courseId, res, "ID khóa học");
    const course = await Course.findById(courseId);
    if (!course) {
        res.status(404);
        throw new Error("Không tìm thấy khóa học");
    }
    if (!canManageCourse(course, user)) {
        res.status(403);
        throw new Error("Bạn không có quyền với khóa học này");
    }
    return course;
};

// POST /api/enrollments/course/:courseId/students  { identifiers: ["SV001", "a@classhub.edu.vn"] }
export const addStudentsToCourse = asyncHandler(async (req, res) => {
    const course = await loadManagedCourse(req.params.courseId, req.user, res);

    const identifiers = [
        ...new Set(req.body.identifiers.map((i) => String(i).trim()).filter(Boolean)),
    ];
    if (identifiers.length === 0) {
        res.status(400);
        throw new Error("Danh sách trống");
    }

    let enrolled = await Enrollment.countDocuments({ course: course._id });
    const results = [];
    const addedIds = [];

    for (const identifier of identifiers) {
        // Có dấu @ thì tìm theo email, ngược lại tìm theo mã số
        const query = identifier.includes("@")
            ? { email: identifier.toLowerCase() }
            : { userCode: identifier.toUpperCase() };
        const student = await User.findOne(query).select("fullName email userCode role isActive");
        const summary = student ? { fullName: student.fullName, userCode: student.userCode || "" } : null;

        let error = "";
        if (!student) error = "Không tìm thấy tài khoản";
        else if (student.role !== "student") error = "Tài khoản này không phải sinh viên";
        else if (!student.isActive) error = "Tài khoản đang bị khóa";
        else if (await Enrollment.exists({ student: student._id, course: course._id })) {
            error = "Sinh viên đã ở trong lớp";
        } else if (course.capacity && enrolled >= course.capacity) error = "Lớp đã đủ sĩ số";

        if (!error) {
            try {
                await Enrollment.create({ student: student._id, course: course._id });
                enrolled += 1;
                addedIds.push(student._id);
            } catch (err) {
                error = err.code === 11000 ? "Sinh viên đã ở trong lớp" : err.message;
            }
        }

        results.push(
            error
                ? { identifier, status: "error", error, student: summary }
                : { identifier, status: "added", student: summary }
        );
    }

    await notifyUsers(addedIds, {
        type: "enrolled",
        title: "Bạn đã được thêm vào lớp",
        message: course.title,
        link: `/student/courses/${course._id}/learn`,
    });

    const added = results.filter((r) => r.status === "added").length;

    await logAudit(req, "enrollment.students_added", {
        targetType: "course",
        targetId: course._id,
        targetLabel: course.title,
        details: `Đã thêm ${added}/${results.length} sinh viên`,
    });

    res.json({
        success: true,
        message: `Đã thêm ${added}/${results.length} sinh viên`,
        results,
    });
});

// DELETE /api/enrollments/course/:courseId/students/:studentId
export const removeStudentFromCourse = asyncHandler(async (req, res) => {
    const course = await loadManagedCourse(req.params.courseId, req.user, res);
    checkId(req.params.studentId, res, "ID sinh viên");

    const enrollment = await Enrollment.findOne({
        course: course._id,
        student: req.params.studentId,
    });
    if (!enrollment) {
        res.status(404);
        throw new Error("Sinh viên không có trong lớp này");
    }

    // Xóa luôn bài nộp của sinh viên trong khóa học này để không còn dữ liệu mồ côi
    const assignments = await Assignment.find({ course: course._id }).select("_id").lean();
    const filter = {
        assignment: { $in: assignments.map((a) => a._id) },
        student: enrollment.student,
    };

    const removed = await User.findById(enrollment.student).select("email");

    await removeSubmissionFiles(filter);
    await Submission.deleteMany(filter);
    await enrollment.deleteOne();

    await logAudit(req, "enrollment.student_removed", {
        targetType: "course",
        targetId: course._id,
        targetLabel: course.title,
        details: `Sinh viên: ${removed?.email || enrollment.student}`,
    });

    res.json({ success: true, message: "Đã xóa sinh viên khỏi lớp" });
});