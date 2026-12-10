import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
    {
        course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
        // Bài học là tài liệu con trong Course nên lưu id của bài học
        lessonId: { type: mongoose.Schema.Types.ObjectId, required: true },
        author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        content: {
            type: String,
            required: [true, "Nội dung câu hỏi là bắt buộc"],
            trim: true,
            maxlength: 2000,
        },
        // Hai trường này được tính lại mỗi khi câu trả lời thay đổi
        answerCount: { type: Number, default: 0 },
        resolved: { type: Boolean, default: false },
    },
    { timestamps: true }
);

questionSchema.index({ course: 1, lessonId: 1, createdAt: -1 });
questionSchema.index({ course: 1, createdAt: -1 });

export default mongoose.model("Question", questionSchema);