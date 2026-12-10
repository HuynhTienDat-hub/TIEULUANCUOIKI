import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        type: {
            type: String,
            enum: ["announcement", "assignment", "graded", "enrolled", "submission", "question", "answer"],
            required: true,
        },
        title: { type: String, required: true, maxlength: 200 },
        message: { type: String, default: "", maxlength: 300 },
        link: { type: String, default: "" },
        read: { type: Boolean, default: false },
    },
    { timestamps: true }
);

notificationSchema.index({ user: 1, read: 1, createdAt: -1 });
// Tự xóa thông báo sau 90 ngày
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 });

export default mongoose.model("Notification", notificationSchema);