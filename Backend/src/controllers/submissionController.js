import mongoose from "mongoose";
import path from "path";
import Submission from "../models/Submission.js";
import Assignment from "../models/Assignment.js";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import asyncHandler from "../utils/asyncHandler.js";
import { canManageCourse } from "../utils/access.js";
import { removeUploadedFile, removeReqFile, resolveUploadPath } from "../utils/file.js";
import { notifyUsers } from "../utils/notify.js";
import { logAudit } from "../utils/logAudit.js";

const checkId = (id, res, label = "ID") => {
    if (!mongoose.isValidObjectId(id)) {
        res.status(400);
        throw new Error(`${label} không hợp lệ`);
    }
};

// POST /api/submissions  (form-data: assignmentId, textContent, file)  (student)
export const submitAssignment = asyncHandler(async (req, res) => {
    try {
        const { assignmentId } = req.body;
        const textContent = (req.body.textContent || "").trim();

        if (!textContent && !req.file) {
            res.status(400);
            throw new Error("Vui lòng nhập nội dung hoặc đính kèm file");
        }

        const assignment = await Assignment.findById(assignmentId);
        if (!assignment) {
            res.status(404);
            throw new Error("Không tìm thấy bài tập");
        }

        const enrolled = await Enrollment.exists({
            student: req.user._id,
            course: assignment.course,
        });
        if (!enrolled) {
            res.status(403);
            throw new Error("Bạn chưa ghi danh khóa học này");
        }

        if (new Date() > assignment.dueDate) {
            res.status(400);
            throw new Error("Đã quá hạn nộp bài");
        }

        // Tên file gốc từ Multer bị sai mã hóa với tiếng Việt, cần chuyển lại sang UTF-8
        const fileData = req.file
            ? {
                fileUrl: `/uploads/submissions/${req.file.filename}`,
                fileName: Buffer.from(req.file.originalname, "latin1").toString("utf8"),
            }
            : null;

        const existing = await Submission.findOne({
            assignment: assignment._id,
            student: req.user._id,
        });

        // Nộp lại: chỉ được khi chưa chấm
        if (existing) {
            if (existing.status === "graded") {
                res.status(400);
                throw new Error("Bài đã được chấm điểm, không thể nộp lại");
            }
            const oldFileUrl = existing.fileUrl;
            existing.textContent = textContent;
            if (fileData) {
                existing.fileUrl = fileData.fileUrl;
                existing.fileName = fileData.fileName;
            }
            await existing.save();
            if (fileData) await removeUploadedFile(oldFileUrl);

            return res.json({ success: true, message: "Đã cập nhật bài nộp", data: existing });
        }

        const submission = await Submission.create({
            assignment: assignment._id,
            student: req.user._id,
            textContent,
            ...fileData,
        });

        const course = await Course.findById(assignment.course).select("teacher").catch(() => null);
        if (course) {
            await notifyUsers([course.teacher], {
                type: "submission",
                title: "Bài nộp mới",
                message: `${req.user.fullName} đã nộp "${assignment.title}"`,
                link: `/teacher/submissions/${submission._id}/grade`,
            });
        }

        res.status(201).json({ success: true, message: "Nộp bài thành công", data: submission });
    } catch (err) {
        await removeReqFile(req.file);
        throw err;
    }
});

// GET /api/submissions/my  (student) - dùng cho trang Grades
export const getMySubmissions = asyncHandler(async (req, res) => {
    const submissions = await Submission.find({ student: req.user._id })
        .populate({
            path: "assignment",
            select: "title maxScore dueDate course",
            populate: { path: "course", select: "title" },
        })
        .sort({ updatedAt: -1 })
        .lean();

    res.json({ success: true, data: submissions.filter((s) => s.assignment) });
});

// GET /api/submissions/assignment/:assignmentId  (chủ khóa học hoặc admin)
export const getAssignmentSubmissions = asyncHandler(async (req, res) => {
    checkId(req.params.assignmentId, res, "ID bài tập");

    const assignment = await Assignment.findById(req.params.assignmentId);
    if (!assignment) {
        res.status(404);
        throw new Error("Không tìm thấy bài tập");
    }

    const course = await Course.findById(assignment.course);
    if (!course || !canManageCourse(course, req.user)) {
        res.status(403);
        throw new Error("Bạn không có quyền xem bài nộp của bài tập này");
    }

    const submissions = await Submission.find({ assignment: assignment._id })
        .populate("student", "fullName email avatar")
        .sort({ createdAt: -1 });

    res.json({ success: true, data: submissions });
});

// Lấy bài nộp, chỉ cho người nộp hoặc giáo viên của khóa học (hoặc admin)
const loadSubmissionWithAccess = async (req, res) => {
    checkId(req.params.id, res, "ID bài nộp");

    const submission = await Submission.findById(req.params.id)
        .populate("student", "fullName email")
        .populate("assignment", "title maxScore dueDate course");

    if (!submission) {
        res.status(404);
        throw new Error("Không tìm thấy bài nộp");
    }

    let allowed = submission.student._id.toString() === req.user._id.toString();
    if (!allowed) {
        const course = await Course.findById(submission.assignment.course);
        allowed = !!course && canManageCourse(course, req.user);
    }
    if (!allowed) {
        res.status(403);
        throw new Error("Bạn không có quyền xem bài nộp này");
    }

    return submission;
};

// GET /api/submissions/:id
export const getSubmissionById = asyncHandler(async (req, res) => {
    const submission = await loadSubmissionWithAccess(req, res);
    res.json({ success: true, data: submission });
});

// GET /api/submissions/:id/file  - tải file bài nộp
export const downloadSubmissionFile = asyncHandler(async (req, res) => {
    const submission = await loadSubmissionWithAccess(req, res);

    const filePath = resolveUploadPath(submission.fileUrl);
    if (!filePath) {
        res.status(404);
        throw new Error("Bài nộp này không có file đính kèm");
    }

    res.download(filePath, submission.fileName || path.basename(filePath));
});

// PATCH /api/submissions/:id/grade  { score, feedback }  (chủ khóa học hoặc admin)
export const gradeSubmission = asyncHandler(async (req, res) => {
    checkId(req.params.id, res, "ID bài nộp");

    const submission = await Submission.findById(req.params.id).populate(
        "assignment",
        "title maxScore course"
    );
    if (!submission) {
        res.status(404);
        throw new Error("Không tìm thấy bài nộp");
    }

    const course = await Course.findById(submission.assignment.course);
    if (!course || !canManageCourse(course, req.user)) {
        res.status(403);
        throw new Error("Bạn không có quyền chấm bài này");
    }

    const { score, feedback } = req.body;
    if (score > submission.assignment.maxScore) {
        res.status(400);
        throw new Error(`Điểm tối đa của bài tập là ${submission.assignment.maxScore}`);
    }

    submission.score = score;
    submission.feedback = feedback || "";
    submission.status = "graded";
    submission.gradedAt = new Date();
    await submission.save();

    await logAudit(req, "submission.graded", {
        targetType: "submission",
        targetId: submission._id,
        targetLabel: submission.assignment.title,
        details: `Điểm: ${score}/${submission.assignment.maxScore}`,
    });


    await notifyUsers([submission.student], {
        type: "graded",
        title: "Bài tập đã được chấm điểm",
        message: `${submission.assignment.title}: ${score}/${submission.assignment.maxScore}`,
        link: `/student/assignments/${submission.assignment._id}`,
    });

    res.json({ success: true, message: "Đã chấm điểm", data: submission });
});