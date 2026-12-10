import AuditLog from "../models/AuditLog.js";
import { AUDIT_ACTIONS } from "../config/auditActions.js";
import asyncHandler from "../utils/asyncHandler.js";

// GET /api/audit-logs?action=&search=&from=YYYY-MM-DD&to=YYYY-MM-DD&page=1&limit=20
export const getAuditLogs = asyncHandler(async (req, res) => {
    const { action, search, from, to, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (action) {
        if (!AUDIT_ACTIONS.includes(action)) {
            res.status(400);
            throw new Error("Loại hành động không hợp lệ");
        }
        filter.action = action;
    }

    if (search) {
        const keyword = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        filter.$or = [
            { actorEmail: { $regex: keyword, $options: "i" } },
            { targetLabel: { $regex: keyword, $options: "i" } },
        ];
    }

    if (from || to) {
        filter.createdAt = {};
        if (from) filter.createdAt.$gte = new Date(`${from}T00:00:00`);
        if (to) filter.createdAt.$lte = new Date(`${to}T23:59:59.999`);
    }

    const pageNum = Math.max(parseInt(page) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit) || 20, 1), 100);

    const [logs, total] = await Promise.all([
        AuditLog.find(filter)
            .sort({ createdAt: -1 })
            .skip((pageNum - 1) * limitNum)
            .limit(limitNum)
            .lean(),
        AuditLog.countDocuments(filter),
    ]);

    res.json({
        success: true,
        data: logs,
        pagination: {
            page: pageNum,
            limit: limitNum,
            total,
            totalPages: Math.ceil(total / limitNum),
        },
    });
});