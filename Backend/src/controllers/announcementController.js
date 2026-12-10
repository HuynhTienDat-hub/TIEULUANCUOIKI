import mongoose from "mongoose";
import Announcement from "../models/Announcement.js";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import asyncHandler from "../utils/asyncHandler.js";
import { canManageCourse } from "../utils/access.js";
import { notifyUsers } from "../utils/notify.js";

const checkId = (id, res, label = "ID") => {
    if (!mongoose.isValidObjectId(id)) {
        res.status(400);
        throw new Error(`${label} không hợp lệ`);
    }
};

const loadAnnouncement = async (id, res) => {
    checkId(id, res, "ID thông báo");
    const announcement = await Announcement.findById(id);
    if (!announcement) {
        res.status(404);
        throw new Error("Không tìm thấy thông báo");
    }
    const course = await Course.findById(announcement.course);
    if (!course) {
        res.status(404);
        throw new Error("Không tìm thấy khóa học");
    }
    return { announcement, course };
};

// POST /api/announcements  { courseId, title, content, pinned }  (chủ khóa học)
export const createAnnouncement = asyncHandler(async (req, res) => {
    const { courseId, title, content, pinned } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
        res.status(404);
        throw new Error("Không tìm thấy khóa học");
    }
    if (!canManageCourse(course, req.user)) {
        res.status(403);
        throw new Error("Bạn không có quyền với khóa học này");
    }

    const announcement = await Announcement.create({
        course: course._id,
        author: req.user._id,
        title,
        content,
        pinned: !!pinned,
    });

    // Báo cho toàn bộ sinh viên trong lớp
    const enrollments = await Enrollment.find({ course: course._id }).select("student").lean();
    await notifyUsers(
        enrollments.map((e) => e.student),
        {
            type: "announcement",
            title: `Thông báo mới: ${title}`,
            message: course.title,
            link: `/student/courses/${course._id}/learn`,
        }
    );

    await announcement.populate("author", "fullName avatar");
    res.status(201).json({ success: true, data: announcement });
});

// GET /api/announcements/course/:courseId  (chủ khóa học, admin hoặc sinh viên đã ghi danh)
export const getCourseAnnouncements = asyncHandler(async (req, res) => {
    checkId(req.params.courseId, res, "ID khóa học");

    const course = await Course.findById(req.params.courseId).lean();
    if (!course) {
        res.status(404);
        throw new Error("Không tìm thấy khóa học");
    }

    if (!canManageCourse(course, req.user)) {
        const enrolled = await Enrollment.exists({ student: req.user._id, course: course._id });
        if (!enrolled) {
            res.status(403);
            throw new Error("Bạn chưa ghi danh khóa học này");
        }
    }

    const announcements = await Announcement.find({ course: course._id })
        .populate("author", "fullName avatar")
        .sort({ pinned: -1, createdAt: -1 })
        .lean();

    res.json({ success: true, data: announcements });
});

// PUT /api/announcements/:id  (chủ khóa học hoặc admin)
export const updateAnnouncement = asyncHandler(async (req, res) => {
    const { announcement, course } = await loadAnnouncement(req.params.id, res);

    if (!canManageCourse(course, req.user)) {
        res.status(403);
        throw new Error("Bạn không có quyền với thông báo này");
    }

    const { title, content, pinned } = req.body;
    if (title !== undefined) announcement.title = title;
    if (content !== undefined) announcement.content = content;
    if (pinned !== undefined) announcement.pinned = pinned;

    await announcement.save();
    await announcement.populate("author", "fullName avatar");
    res.json({ success: true, data: announcement });
});

// DELETE /api/announcements/:id  (chủ khóa học hoặc admin)
export const deleteAnnouncement = asyncHandler(async (req, res) => {
    const { announcement, course } = await loadAnnouncement(req.params.id, res);

    if (!canManageCourse(course, req.user)) {
        res.status(403);
        throw new Error("Bạn không có quyền với thông báo này");
    }

    await announcement.deleteOne();
    res.json({ success: true, message: "Đã xóa thông báo" });
});