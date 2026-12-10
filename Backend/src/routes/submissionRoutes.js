import express from "express";
import { body } from "express-validator";
import {
    submitAssignment,
    getMySubmissions,
    getAssignmentSubmissions,
    getSubmissionById,
    downloadSubmissionFile,
    gradeSubmission,
} from "../controllers/submissionController.js";
import { protect, authorize } from "../middlewares/auth.js";
import { uploadSubmissionFile } from "../middlewares/upload.js";
import { uploadLimiter } from "../middlewares/rateLimiters.js";
import validate from "../middlewares/validate.js";

const router = express.Router();

router.use(protect);

router.post(
    "/",
    authorize("student"),
    uploadLimiter,
    uploadSubmissionFile,
    [
        body("assignmentId").isMongoId().withMessage("ID bài tập không hợp lệ"),
        body("textContent").optional().isString().withMessage("Nội dung bài nộp không hợp lệ"),
    ],
    validate,
    submitAssignment
);

// Các route cố định phải đặt trước "/:id"
router.get("/my", authorize("student"), getMySubmissions);
router.get("/assignment/:assignmentId", authorize("teacher", "admin"), getAssignmentSubmissions);

router.get("/:id/file", downloadSubmissionFile);

router.get("/:id", getSubmissionById);

router.patch(
    "/:id/grade",
    authorize("teacher", "admin"),
    [
        body("score").isFloat({ min: 0 }).withMessage("Điểm phải là số không âm"),
        body("feedback").optional().isString().withMessage("Nhận xét không hợp lệ"),
    ],
    validate,
    gradeSubmission
);

export default router;