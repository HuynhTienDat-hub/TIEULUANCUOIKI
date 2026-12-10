import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Tên danh mục là bắt buộc"],
            unique: true,
            trim: true,
            maxlength: 100,
        },
        description: { type: String, default: "", maxlength: 500 },
    },
    { timestamps: true }
);

export default mongoose.model("Category", categorySchema);