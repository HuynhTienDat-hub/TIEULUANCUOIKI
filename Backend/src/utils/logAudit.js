import AuditLog from "../models/AuditLog.js";

export const logAudit = async (
    req,
    action,
    { targetType = "", targetId = "", targetLabel = "", details = "", actorEmail = "" } = {}
) => {
    try {
        await AuditLog.create({
            actor: req.user?._id,
            actorEmail: req.user?.email || actorEmail,
            actorRole: req.user?.role || "",
            action,
            targetType,
            targetId: String(targetId || ""),
            targetLabel,
            details: String(details).slice(0, 500),
            ip: req.ip || "",
        });
    } catch (err) {
        console.error("Không ghi được nhật ký:", err.message);
    }
};