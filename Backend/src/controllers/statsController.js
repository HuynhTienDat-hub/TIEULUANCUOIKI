import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import Assignment from "../models/Assignment.js";
import Submission from "../models/Submission.js";
import asyncHandler from "../utils/asyncHandler.js";
import User from "../models/User.js";

// GET /api/stats/teacher  (teacher)
export const getTeacherStats = asyncHandler(async (req, res) => {
    const courses = await Course.find({ teacher: req.user._id }).select("_id status").lean();
    const courseIds = courses.map((c) => c._id);

    const [studentIds, assignments] = await Promise.all([
        Enrollment.distinct("student", { course: { $in: courseIds } }),
        Assignment.find({ course: { $in: courseIds } }).select("_id").lean(),
    ]);

    const pendingSubmissions = await Submission.countDocuments({
        assignment: { $in: assignments.map((a) => a._id) },
        status: "submitted",
    });

    res.json({
        success: true,
        data: {
            totalCourses: courses.length,
            publishedCourses: courses.filter((c) => c.status === "published").length,
            totalStudents: studentIds.length,
            totalAssignments: assignments.length,
            pendingSubmissions,
        },
    });
});

// GET /api/stats/admin  (admin)
export const getAdminStats = asyncHandler(async (req, res) => {
    const [
        roleCounts,
        lockedUsers,
        courseCounts,
        totalEnrollments,
        totalAssignments,
        totalSubmissions,
        recentUsers,
    ] = await Promise.all([
        User.aggregate([{ $group: { _id: "$role", total: { $sum: 1 } } }]),
        User.countDocuments({ isActive: false }),
        Course.aggregate([{ $group: { _id: "$status", total: { $sum: 1 } } }]),
        Enrollment.countDocuments(),
        Assignment.countDocuments(),
        Submission.countDocuments(),
        User.find().sort({ createdAt: -1 }).limit(5).select("fullName email role createdAt").lean(),
    ]);

    const byRole = Object.fromEntries(roleCounts.map((r) => [r._id, r.total]));
    const byStatus = Object.fromEntries(courseCounts.map((c) => [c._id, c.total]));

    res.json({
        success: true,
        data: {
            totalUsers: roleCounts.reduce((sum, r) => sum + r.total, 0),
            admins: byRole.admin || 0,
            teachers: byRole.teacher || 0,
            students: byRole.student || 0,
            lockedUsers,
            totalCourses: (byStatus.published || 0) + (byStatus.draft || 0),
            publishedCourses: byStatus.published || 0,
            totalEnrollments,
            totalAssignments,
            totalSubmissions,
            recentUsers,
        },
    });
});