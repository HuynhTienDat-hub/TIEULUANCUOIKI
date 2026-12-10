import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
    {
        // Người thực hiện (trống nếu chưa đăng nhập, ví dụ đăng nhập thất bại)
        actor: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        // Các trường dưới là bản ghi tại thời điểm xảy ra, vẫn đọc được khi dữ liệu gốc đã bị xóa
        actorEmail: { type: String, default: "" },
        actorRole: { type: String, default: "" },
        action: { type: String, required: true },
        targetType: { type: String, default: "" },
        targetId: { type: String, default: "" },
        targetLabel: { type: String, default: "" },
        details: { type: String, default: "", maxlength: 500 },
        ip: { type: String, default: "" },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });

export default mongoose.model("AuditLog", auditLogSchema);