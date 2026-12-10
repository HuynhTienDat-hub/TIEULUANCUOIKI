import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema(
    {
        course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
        title: { type: String, required: [true, "Tiêu đề bài tập là bắt buộc"], trim: true },
        description: { type: String, default: "" },
        dueDate: { type: Date, required: [true, "Hạn nộp là bắt buộc"] },
        maxScore: { type: Number, default: 10, min: 1 },
    },
    { timestamps: true }
);

assignmentSchema.index({ course: 1 });

export default mongoose.model("Assignment", assignmentSchema);