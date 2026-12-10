import mongoose from "mongoose";

const announcementSchema = new mongoose.Schema(
    {
        course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
        author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        title: { type: String, required: [true, "Tiêu đề là bắt buộc"], trim: true, maxlength: 150 },
        content: { type: String, required: [true, "Nội dung là bắt buộc"], trim: true, maxlength: 5000 },
        pinned: { type: Boolean, default: false },
    },
    { timestamps: true }
);

announcementSchema.index({ course: 1, pinned: -1, createdAt: -1 });

export default mongoose.model("Announcement", announcementSchema);