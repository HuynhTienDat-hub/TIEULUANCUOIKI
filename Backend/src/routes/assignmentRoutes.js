import express from "express";
import { body } from "express-validator";
import {
    createAssignment,
    getCourseAssignments,
    getMyAssignments,
    getAssignmentById,
    updateAssignment,
    deleteAssignment,
} from "../controllers/assignmentController.js";
import { protect, authorize } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";

const router = express.Router();

router.use(protect);

router.post(
    "/",
    authorize("teacher"),
    [
        body("courseId").isMongoId().withMessage("ID khóa học không hợp lệ"),
        body("title").trim().notEmpty().withMessage("Tiêu đề bài tập là bắt buộc"),
        body("dueDate").isISO8601().withMessage("Hạn nộp không hợp lệ").toDate(),
        body("maxScore").optional().isFloat({ min: 1 }).withMessage("Điểm tối đa phải từ 1 trở lên"),
    ],
    validate,
    createAssignment
);

router.get("/my", authorize("student"), getMyAssignments);
router.get("/course/:courseId", getCourseAssignments);
router.get("/:id", getAssignmentById);

router.put(
    "/:id",
    authorize("teacher", "admin"),
    [
        body("title").optional().trim().notEmpty().withMessage("Tiêu đề không được rỗng"),
        body("dueDate").optional().isISO8601().withMessage("Hạn nộp không hợp lệ").toDate(),
        body("maxScore").optional().isFloat({ min: 1 }).withMessage("Điểm tối đa phải từ 1 trở lên"),
    ],
    validate,
    updateAssignment
);

router.delete("/:id", authorize("teacher", "admin"), deleteAssignment);

export default router;