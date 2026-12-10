import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema(
    {
        assignment: { type: mongoose.Schema.Types.ObjectId, ref: "Assignment", required: true },
        student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        textContent: { type: String, default: "" },
        fileUrl: { type: String, default: "" },
        score: { type: Number, default: null, min: 0 },
        feedback: { type: String, default: "" },
        status: { type: String, enum: ["submitted", "graded"], default: "submitted" },
        gradedAt: { type: Date },
    },
    { timestamps: true }
);

// Mỗi sinh viên chỉ có một bài nộp cho mỗi bài tập
submissionSchema.index({ assignment: 1, student: 1 }, { unique: true });

export default mongoose.model("Submission", submissionSchema);