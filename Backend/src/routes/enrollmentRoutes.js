import express from "express";
import { body } from "express-validator";
import {
    enroll,
    getMyEnrollments,
    getMyEnrollment,
    getCourseStudents,
    setLessonCompleted,
    addStudentsToCourse,
    removeStudentFromCourse,
} from "../controllers/enrollmentController.js";
import { protect, authorize } from "../middlewares/auth.js";
import { contentLimiter } from "../middlewares/rateLimiters.js";
import validate from "../middlewares/validate.js";

const router = express.Router();

router.use(protect);

router.post(
    "/",
    authorize("student"),
    contentLimiter,
    [body("courseId").isMongoId().withMessage("ID khóa học không hợp lệ")],
    validate,
    enroll
);

router.get("/my", authorize("student"), getMyEnrollments);
router.get("/my/:courseId", authorize("student"), getMyEnrollment);

router.get("/course/:courseId", authorize("teacher", "admin"), getCourseStudents);

router.post(
    "/course/:courseId/students",
    authorize("teacher", "admin"),
    [body("identifiers").isArray({ min: 1, max: 100 }).withMessage("Danh sách từ 1 đến 100 mục")],
    validate,
    addStudentsToCourse
);

router.delete(
    "/course/:courseId/students/:studentId",
    authorize("teacher", "admin"),
    removeStudentFromCourse
);

router.patch(
    "/:courseId/lessons/:lessonId",
    authorize("student"),
    [body("completed").optional().isBoolean().withMessage("completed phải là true hoặc false")],
    validate,
    setLessonCompleted
);

export default router;