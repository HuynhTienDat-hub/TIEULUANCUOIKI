import express from "express";
import { query } from "express-validator";
import { getAuditLogs } from "../controllers/auditLogController.js";
import { protect, authorize } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";

const router = express.Router();

router.use(protect, authorize("admin"));

const dateRule = (field) =>
    query(field)
        .optional({ values: "falsy" })
        .matches(/^\d{4}-\d{2}-\d{2}$/)
        .withMessage("Ngày phải có dạng YYYY-MM-DD")
        .isISO8601({ strict: true })
        .withMessage("Ngày không hợp lệ");

router.get("/", [dateRule("from"), dateRule("to")], validate, getAuditLogs);

export default router;