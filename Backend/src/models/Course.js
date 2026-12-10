import mongoose from "mongoose";

const lessonSchema = new mongoose.Schema(
    {
        title: { type: String, required: [true, "Tên bài học là bắt buộc"], trim: true },
        content: { type: String, default: "" },
        videoUrl: { type: String, default: "" },
        documentUrl: { type: String, default: "" },
        order: { type: Number, default: 0 },
    },
    { timestamps: true }
);

const courseSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Tên khóa học là bắt buộc"],
            trim: true,
            maxlength: 200,
        },
        description: { type: String, required: [true, "Mô tả là bắt buộc"] },
        thumbnail: { type: String, default: "" },
        category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
        teacher: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        // Mã khóa học (ví dụ WEB101), không trùng trong cùng một học kỳ
        code: { type: String, trim: true, uppercase: true, maxlength: 20 },
        semester: { type: String, trim: true, default: "", maxlength: 30 },
        // null nghĩa là không giới hạn sĩ số
        capacity: { type: Number, min: 1, default: null },
        // false: chỉ giảng viên thêm sinh viên, sinh viên không tự ghi danh được
        allowSelfEnroll: { type: Boolean, default: true },
        lessons: [lessonSchema],
        status: { type: String, enum: ["draft", "published"], default: "draft" },
    },
    { timestamps: true }
);

courseSchema.index({ title: "text", description: "text" });
courseSchema.index({ category: 1 });
courseSchema.index({ teacher: 1 });
courseSchema.index(
    { code: 1, semester: 1 },
    { unique: true, partialFilterExpression: { code: { $type: "string" } } }
);

export default mongoose.model("Course", courseSchema);