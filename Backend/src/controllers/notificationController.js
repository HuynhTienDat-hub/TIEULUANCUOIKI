import mongoose from "mongoose";
import Notification from "../models/Notification.js";
import asyncHandler from "../utils/asyncHandler.js";

// GET /api/notifications?limit=15
export const getNotifications = asyncHandler(async (req, res) => {
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 15, 1), 50);

    const [notifications, unreadCount] = await Promise.all([
        Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(limit).lean(),
        Notification.countDocuments({ user: req.user._id, read: false }),
    ]);

    res.json({ success: true, data: notifications, unreadCount });
});

// PATCH /api/notifications/:id/read
export const markAsRead = asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        res.status(400);
        throw new Error("ID không hợp lệ");
    }

    // Chỉ đánh dấu được thông báo của chính mình
    const notification = await Notification.findOneAndUpdate(
        { _id: req.params.id, user: req.user._id },
        { read: true },
        { new: true }
    );
    if (!notification) {
        res.status(404);
        throw new Error("Không tìm thấy thông báo");
    }

    res.json({ success: true, data: notification });
});

// PATCH /api/notifications/read-all
export const markAllAsRead = asyncHandler(async (req, res) => {
    await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
    res.json({ success: true });
});