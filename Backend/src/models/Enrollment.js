import mongoose from "mongoose";

const enrollmentSchema = new mongoose.Schema(
    {
        student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
        completedLessons: [{ type: mongoose.Schema.Types.ObjectId }],
        progress: { type: Number, default: 0, min: 0, max: 100 },
    },
    { timestamps: true }
);

// Một sinh viên không thể ghi danh trùng một khóa học
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

export default mongoose.model("Enrollment", enrollmentSchema);