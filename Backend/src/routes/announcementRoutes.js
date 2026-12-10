import express from "express";
import { body } from "express-validator";
import {
    createAnnouncement,
    getCourseAnnouncements,
    updateAnnouncement,
    deleteAnnouncement,
} from "../controllers/announcementController.js";
import { protect, authorize } from "../middlewares/auth.js";
import { contentLimiter } from "../middlewares/rateLimiters.js";
import validate from "../middlewares/validate.js";

const router = express.Router();

router.use(protect);

router.post(
    "/",
    authorize("teacher"),
    contentLimiter,
    [
        body("courseId").isMongoId().withMessage("ID khóa học không hợp lệ"),
        body("title").trim().notEmpty().withMessage("Tiêu đề là bắt buộc").isLength({ max: 150 }).withMessage("Tiêu đề tối đa 150 ký tự"),
        body("content").trim().notEmpty().withMessage("Nội dung là bắt buộc").isLength({ max: 5000 }).withMessage("Nội dung tối đa 5000 ký tự"),
        body("pinned").optional().isBoolean().withMessage("Giá trị ghim không hợp lệ").toBoolean(),
    ],
    validate,
    createAnnouncement
);

router.get("/course/:courseId", getCourseAnnouncements);

router.put(
    "/:id",
    authorize("teacher", "admin"),
    [
        body("title").optional().trim().notEmpty().withMessage("Tiêu đề không được rỗng").isLength({ max: 150 }).withMessage("Tiêu đề tối đa 150 ký tự"),
        body("content").optional().trim().notEmpty().withMessage("Nội dung không được rỗng").isLength({ max: 5000 }).withMessage("Nội dung tối đa 5000 ký tự"),
        body("pinned").optional().isBoolean().withMessage("Giá trị ghim không hợp lệ").toBoolean(),
    ],
    validate,
    updateAnnouncement
);

router.delete("/:id", authorize("teacher", "admin"), deleteAnnouncement);

export default router;