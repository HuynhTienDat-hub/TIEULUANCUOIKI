import express from "express";
import { body } from "express-validator";
import {
    getCourseQuestions,
    createQuestion,
    deleteQuestion,
    createAnswer,
} from "../controllers/qaController.js";
import { protect, authorize } from "../middlewares/auth.js";
import { contentLimiter } from "../middlewares/rateLimiters.js";
import validate from "../middlewares/validate.js";

const router = express.Router();

router.use(protect);

const contentRule = (label) =>
    body("content")
        .trim()
        .notEmpty()
        .withMessage(`${label} không được để trống`)
        .isLength({ max: 2000 })
        .withMessage(`${label} tối đa 2000 ký tự`);

router.get("/course/:courseId", getCourseQuestions);

router.post(
    "/",
    authorize("student"),
    contentLimiter,
    [
        body("courseId").isMongoId().withMessage("ID khóa học không hợp lệ"),
        body("lessonId").isMongoId().withMessage("ID bài học không hợp lệ"),
        contentRule("Câu hỏi"),
    ],
    validate,
    createQuestion
);

router.delete("/:id", deleteQuestion);

router.post("/:id/answers", contentLimiter, [contentRule("Câu trả lời")], validate, createAnswer);

export default router;