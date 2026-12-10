import mongoose from "mongoose";

const answerSchema = new mongoose.Schema(
    {
        question: { type: mongoose.Schema.Types.ObjectId, ref: "Question", required: true },
        course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
        author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        content: {
            type: String,
            required: [true, "Nội dung trả lời là bắt buộc"],
            trim: true,
            maxlength: 2000,
        },
        accepted: { type: Boolean, default: false },
    },
    { timestamps: true }
);

answerSchema.index({ question: 1, createdAt: 1 });

export default mongoose.model("Answer", answerSchema);