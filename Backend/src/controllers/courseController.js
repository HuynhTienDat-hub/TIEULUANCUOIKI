import mongoose from "mongoose";
import Course from "../models/Course.js";
import Category from "../models/Category.js";
import Enrollment from "../models/Enrollment.js";
import Assignment from "../models/Assignment.js";
import Submission from "../models/Submission.js";
import Announcement from "../models/Announcement.js";
import asyncHandler from "../utils/asyncHandler.js";
import { removeUploadedFile, removeReqFile, removeSubmissionFiles } from "../utils/file.js";
import { deleteQuestionsWhere } from "../utils/cleanup.js";
import { logAudit } from "../utils/logAudit.js";

const checkId = (id, res, label = "ID") => {
    if (!mongoose.isValidObjectId(id)) {
        res.status(400);
        throw new Error(`${label} không hợp lệ`);
    }
};

const findCourseOrFail = async (id, res) => {
    checkId(id, res, "ID khóa học");
    const course = await Course.findById(id);
    if (!course) {
        res.status(404);
        throw new Error("Không tìm thấy khóa học");
    }
    return course;
};

// Kiểm tra quyền sở hữu: chủ khóa học hoặc admin
const assertCanManage = (course, user, res) => {
    const isOwner = course.teacher.toString() === user._id.toString();
    if (!isOwner && user.role !== "admin") {
        res.status(403);
        throw new Error("Bạn không có quyền với khóa học này");
    }
};

const assertCodeAvailable = async (code, semester, excludeId, res) => {
    if (!code) return;
    const filter = { code, semester };
    if (excludeId) filter._id = { $ne: excludeId };
    if (await Course.exists(filter)) {
        res.status(400);
        throw new Error("Mã khóa học đã tồn tại trong học kỳ này");
    }
};

const withLessonCount = (course) => {
    const { lessons, ...rest } = course;
    return { ...rest, lessonCount: lessons ? lessons.length : 0 };
};

// GET /api/courses?search=&category=&page=1&limit=9&status=
export const getCourses = asyncHandler(async (req, res) => {
    const { search, category, status, page = 1, limit = 9 } = req.query;
    const filter = {};

    if (req.user?.role === "admin") {
        if (status) filter.status = status;
    } else {
        filter.status = "published";
    }

    if (category && mongoose.isValidObjectId(category)) filter.category = category;

    if (search) {
        const keyword = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        filter.$or = [
            { title: { $regex: keyword, $options: "i" } },
            { description: { $regex: keyword, $options: "i" } },
            { code: { $regex: keyword, $options: "i" } },
        ];
    }

    const pageNum = Math.max(parseInt(page) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit) || 9, 1), 50);

    const [courses, total] = await Promise.all([
        Course.find(filter)
            .populate("category", "name")
            .populate("teacher", "fullName avatar")
            .sort({ createdAt: -1 })
            .skip((pageNum - 1) * limitNum)
            .limit(limitNum)
            .lean(),
        Course.countDocuments(filter),
    ]);

    res.json({
        success: true,
        data: courses.map(withLessonCount),
        pagination: {
            page: pageNum,
            limit: limitNum,
            total,
            totalPages: Math.ceil(total / limitNum),
        },
    });
});

// GET /api/courses/my  (teacher)
export const getMyCourses = asyncHandler(async (req, res) => {
    const courses = await Course.find({ teacher: req.user._id })
        .populate("category", "name")
        .sort({ createdAt: -1 })
        .lean();

    const counts = await Enrollment.aggregate([
        { $match: { course: { $in: courses.map((c) => c._id) } } },
        { $group: { _id: "$course", total: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [c._id.toString(), c.total]));

    res.json({
        success: true,
        data: courses.map((c) => ({
            ...withLessonCount(c),
            studentCount: countMap.get(c._id.toString()) || 0,
        })),
    });
});

// GET /api/courses/:id
export const getCourseById = asyncHandler(async (req, res) => {
    checkId(req.params.id, res, "ID khóa học");

    const course = await Course.findById(req.params.id)
        .populate("category", "name")
        .populate("teacher", "fullName email avatar");

    if (!course) {
        res.status(404);
        throw new Error("Không tìm thấy khóa học");
    }

    const user = req.user;
    const isOwner = !!user && course.teacher._id.toString() === user._id.toString();
    const isAdmin = user?.role === "admin";
    let isEnrolled = false;

    if (user?.role === "student") {
        isEnrolled = !!(await Enrollment.exists({ student: user._id, course: course._id }));
    }

    // Khóa học nháp chỉ chủ khóa học và admin xem được
    if (course.status !== "published" && !isOwner && !isAdmin) {
        res.status(404);
        throw new Error("Không tìm thấy khóa học");
    }

    const data = course.toObject();
    data.lessons.sort((a, b) => a.order - b.order);

    // Chưa ghi danh thì chỉ thấy tiêu đề bài học
    if (!isOwner && !isAdmin && !isEnrolled) {
        data.lessons = data.lessons.map(({ _id, title, order }) => ({ _id, title, order }));
    }

    data.access = { isOwner, isEnrolled };
    data.enrolledCount = await Enrollment.countDocuments({ course: course._id });
    res.json({ success: true, data });
});

// POST /api/courses  (teacher)
export const createCourse = asyncHandler(async (req, res) => {
    const { title, description, category, status, semester, capacity, allowSelfEnroll } = req.body;
    const code = req.body.code.trim().toUpperCase();

    const categoryExists = await Category.exists({ _id: category });
    if (!categoryExists) {
        res.status(400);
        throw new Error("Danh mục không tồn tại");
    }
    await assertCodeAvailable(code, semester || "", null, res);

    const course = await Course.create({
        title,
        description,
        category,
        status,
        code,
        semester: semester || "",
        capacity: capacity ?? null,
        allowSelfEnroll,
        teacher: req.user._id,
    });

    res.status(201).json({ success: true, data: course });
});

// PUT /api/courses/:id  (chủ khóa học hoặc admin)
export const updateCourse = asyncHandler(async (req, res) => {
    const course = await findCourseOrFail(req.params.id, res);
    assertCanManage(course, req.user, res);

    const oldStatus = course.status;
    const { title, description, category, status, semester, capacity, allowSelfEnroll } = req.body;

    if (category) {
        const categoryExists = await Category.exists({ _id: category });
        if (!categoryExists) {
            res.status(400);
            throw new Error("Danh mục không tồn tại");
        }
        course.category = category;
    }

    // Mã khóa học và học kỳ: kiểm tra trùng khi một trong hai thay đổi
    const nextCode = req.body.code !== undefined ? req.body.code.trim().toUpperCase() : course.code;
    const nextSemester = semester !== undefined ? semester.trim() : course.semester;
    if (req.body.code !== undefined || semester !== undefined) {
        await assertCodeAvailable(nextCode, nextSemester || "", course._id, res);
    }

    // Sĩ số mới không được nhỏ hơn số sinh viên đang học
    if (capacity !== undefined && capacity !== null) {
        const enrolled = await Enrollment.countDocuments({ course: course._id });
        if (capacity < enrolled) {
            res.status(400);
            throw new Error(`Sĩ số tối đa không được nhỏ hơn số sinh viên hiện tại (${enrolled})`);
        }
    }

    if (title !== undefined) course.title = title;
    if (description !== undefined) course.description = description;
    if (status !== undefined) course.status = status;
    if (req.body.code !== undefined) course.code = nextCode || undefined;
    if (semester !== undefined) course.semester = nextSemester;
    if (capacity !== undefined) course.capacity = capacity;
    if (allowSelfEnroll !== undefined) course.allowSelfEnroll = allowSelfEnroll;

    await course.save();

    if (status !== undefined && status !== oldStatus) {
        await logAudit(req, "course.status_changed", {
            targetType: "course",
            targetId: course._id,
            targetLabel: course.title,
            details: `${oldStatus} → ${course.status}`,
        });
    }

    res.json({ success: true, data: course });
});

// DELETE /api/courses/:id  (chủ khóa học hoặc admin)
export const deleteCourse = asyncHandler(async (req, res) => {
    const course = await findCourseOrFail(req.params.id, res);
    assertCanManage(course, req.user, res);

    // Xóa dữ liệu liên quan để không còn bản ghi mồ côi
    const assignments = await Assignment.find({ course: course._id }).select("_id");
    const assignmentIds = assignments.map((a) => a._id);

    await removeSubmissionFiles({ assignment: { $in: assignmentIds } });
    await removeUploadedFile(course.thumbnail);
    await Promise.all(course.lessons.map((l) => removeUploadedFile(l.documentUrl)));

    await Submission.deleteMany({ assignment: { $in: assignmentIds } });
    await Assignment.deleteMany({ course: course._id });
    await Enrollment.deleteMany({ course: course._id });
    await Announcement.deleteMany({ course: course._id });
    await deleteQuestionsWhere({ course: course._id });
    await course.deleteOne();

    await logAudit(req, "course.deleted", {
        targetType: "course",
        targetId: course._id,
        targetLabel: course.title,
        details: course.code ? `Mã khóa học: ${course.code}` : "",
    });

    res.json({ success: true, message: "Đã xóa khóa học" });
});

// ---------- Lessons ----------

// POST /api/courses/:id/lessons
export const addLesson = asyncHandler(async (req, res) => {
    const course = await findCourseOrFail(req.params.id, res);
    assertCanManage(course, req.user, res);

    const { title, content, videoUrl, order } = req.body;

    course.lessons.push({
        title,
        content,
        videoUrl,
        order: order ?? course.lessons.length + 1,
    });

    await course.save();
    res.status(201).json({
        success: true,
        data: course.lessons[course.lessons.length - 1],
    });
});

// PUT /api/courses/:id/lessons/:lessonId
export const updateLesson = asyncHandler(async (req, res) => {
    const course = await findCourseOrFail(req.params.id, res);
    assertCanManage(course, req.user, res);

    checkId(req.params.lessonId, res, "ID bài học");
    const lesson = course.lessons.id(req.params.lessonId);
    if (!lesson) {
        res.status(404);
        throw new Error("Không tìm thấy bài học");
    }

    const { title, content, videoUrl, order } = req.body;
    if (title !== undefined) lesson.title = title;
    if (content !== undefined) lesson.content = content;
    if (videoUrl !== undefined) lesson.videoUrl = videoUrl;
    if (order !== undefined) lesson.order = order;

    await course.save();
    res.json({ success: true, data: lesson });
});

// DELETE /api/courses/:id/lessons/:lessonId
export const deleteLesson = asyncHandler(async (req, res) => {
    const course = await findCourseOrFail(req.params.id, res);
    assertCanManage(course, req.user, res);

    checkId(req.params.lessonId, res, "ID bài học");
    const lesson = course.lessons.id(req.params.lessonId);
    if (!lesson) {
        res.status(404);
        throw new Error("Không tìm thấy bài học");
    }

    const oldDocument = lesson.documentUrl;
    const lessonId = lesson._id;
    lesson.deleteOne();
    await course.save();
    await removeUploadedFile(oldDocument);
    await deleteQuestionsWhere({ course: course._id, lessonId });
    res.json({ success: true, message: "Đã xóa bài học" });
});

// POST /api/courses/:id/thumbnail  (form-data, field "thumbnail")
export const uploadCourseThumbnail = asyncHandler(async (req, res) => {
    try {
        if (!req.file) {
            res.status(400);
            throw new Error("Vui lòng chọn file ảnh");
        }
        const course = await findCourseOrFail(req.params.id, res);
        assertCanManage(course, req.user, res);

        const oldUrl = course.thumbnail;
        course.thumbnail = `/uploads/avatars/${req.file.filename}`;
        await course.save();
        await removeUploadedFile(oldUrl);

        res.json({ success: true, data: { thumbnail: course.thumbnail } });
    } catch (err) {
        await removeReqFile(req.file);
        throw err;
    }
});

// POST /api/courses/:id/lessons/:lessonId/document  (form-data, field "document")
export const uploadLessonDocument = asyncHandler(async (req, res) => {
    try {
        if (!req.file) {
            res.status(400);
            throw new Error("Vui lòng chọn file PDF");
        }
        const course = await findCourseOrFail(req.params.id, res);
        assertCanManage(course, req.user, res);

        checkId(req.params.lessonId, res, "ID bài học");
        const lesson = course.lessons.id(req.params.lessonId);
        if (!lesson) {
            res.status(404);
            throw new Error("Không tìm thấy bài học");
        }

        const oldUrl = lesson.documentUrl;
        lesson.documentUrl = `/uploads/documents/${req.file.filename}`;
        await course.save();
        await removeUploadedFile(oldUrl);

        res.json({ success: true, data: lesson });
    } catch (err) {
        await removeReqFile(req.file);
        throw err;
    }
});