import express from "express";
import { body } from "express-validator";
import {
    getCourses,
    getMyCourses,
    getCourseById,
    createCourse,
    updateCourse,
    deleteCourse,
    addLesson,
    updateLesson,
    deleteLesson,
    uploadCourseThumbnail,
    uploadLessonDocument,
} from "../controllers/courseController.js";
import { protect, authorize, optionalAuth } from "../middlewares/auth.js";
import { uploadThumbnail, uploadDocument } from "../middlewares/upload.js";
import { uploadLimiter } from "../middlewares/rateLimiters.js";
import validate from "../middlewares/validate.js";

const router = express.Router();

const courseCreateRules = [
    body("title").trim().notEmpty().withMessage("Tên khóa học là bắt buộc"),
    body("description").trim().notEmpty().withMessage("Mô tả là bắt buộc"),
    body("category").isMongoId().withMessage("Danh mục không hợp lệ"),
    body("status").optional().isIn(["draft", "published"]).withMessage("Trạng thái không hợp lệ"),
    body("code")
        .trim()
        .matches(/^[A-Za-z0-9._-]{2,20}$/)
        .withMessage("Mã khóa học 2-20 ký tự: chữ, số, dấu chấm, gạch dưới hoặc gạch ngang"),
    body("semester").optional().trim().isLength({ max: 30 }).withMessage("Học kỳ tối đa 30 ký tự"),
    body("capacity")
        .optional({ nullable: true })
        .isInt({ min: 1, max: 1000 })
        .withMessage("Sĩ số tối đa từ 1 đến 1000")
        .toInt(),
    body("allowSelfEnroll").optional().isBoolean().withMessage("Giá trị không hợp lệ").toBoolean(),
];

const courseUpdateRules = [
    body("title").optional().trim().notEmpty().withMessage("Tên khóa học không được rỗng"),
    body("description").optional().trim().notEmpty().withMessage("Mô tả không được rỗng"),
    body("category").optional().isMongoId().withMessage("Danh mục không hợp lệ"),
    body("status").optional().isIn(["draft", "published"]).withMessage("Trạng thái không hợp lệ"),
    body("code")
        .optional()
        .trim()
        .matches(/^[A-Za-z0-9._-]{2,20}$/)
        .withMessage("Mã khóa học 2-20 ký tự: chữ, số, dấu chấm, gạch dưới hoặc gạch ngang"),
    body("semester").optional().trim().isLength({ max: 30 }).withMessage("Học kỳ tối đa 30 ký tự"),
    body("capacity")
        .optional({ nullable: true })
        .isInt({ min: 1, max: 1000 })
        .withMessage("Sĩ số tối đa từ 1 đến 1000")
        .toInt(),
    body("allowSelfEnroll").optional().isBoolean().withMessage("Giá trị không hợp lệ"),
];

const lessonCreateRules = [
    body("title").trim().notEmpty().withMessage("Tên bài học là bắt buộc"),
    body("videoUrl").optional({ values: "falsy" }).isURL().withMessage("Link video không hợp lệ"),
    body("order").optional().isInt({ min: 0 }).withMessage("Thứ tự không hợp lệ"),
];

const lessonUpdateRules = [
    body("title").optional().trim().notEmpty().withMessage("Tên bài học không được rỗng"),
    body("videoUrl").optional({ values: "falsy" }).isURL().withMessage("Link video không hợp lệ"),
    body("order").optional().isInt({ min: 0 }).withMessage("Thứ tự không hợp lệ"),
];

// Công khai (có đăng nhập thì nhận diện được người dùng)
router.get("/", optionalAuth, getCourses);

// Phải đặt trước "/:id" để "my" không bị hiểu là một id
router.get("/my", protect, authorize("teacher"), getMyCourses);

router.get("/:id", optionalAuth, getCourseById);

// Quản lý khóa học
router.post("/", protect, authorize("teacher"), courseCreateRules, validate, createCourse);
router.put("/:id", protect, authorize("teacher", "admin"), courseUpdateRules, validate, updateCourse);
router.delete("/:id", protect, authorize("teacher", "admin"), deleteCourse);

// Quản lý bài học
router.post("/:id/lessons", protect, authorize("teacher", "admin"), lessonCreateRules, validate, addLesson);
router.put("/:id/lessons/:lessonId", protect, authorize("teacher", "admin"), lessonUpdateRules, validate, updateLesson);
router.delete("/:id/lessons/:lessonId", protect, authorize("teacher", "admin"), deleteLesson);

// Upload ảnh khóa học và tài liệu bài học
router.post(
    "/:id/thumbnail",
    protect,
    authorize("teacher", "admin"),
    uploadLimiter,
    uploadThumbnail,
    uploadCourseThumbnail
);

router.post(
    "/:id/lessons/:lessonId/document",
    protect,
    authorize("teacher", "admin"),
    uploadLimiter,
    uploadDocument,
    uploadLessonDocument
);

export default router;