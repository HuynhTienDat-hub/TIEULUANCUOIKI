import express from "express";
import { body } from "express-validator";
import {
    getUsers,
    getUserById,
    createUser,
    bulkCreateUsers,
    updateUserStatus,
    updateUserRole,
    updateUserInfo,
    resetUserPassword,
    deleteUser,
} from "../controllers/userController.js";
import { protect, authorize } from "../middlewares/auth.js";
import { EMAIL_DOMAIN, isSchoolEmail } from "../config/constants.js";
import validate from "../middlewares/validate.js";

const router = express.Router();

// Toàn bộ route trong file này chỉ dành cho Admin
router.use(protect, authorize("admin"));

router.get("/", getUsers);

router.post(
    "/",
    [
        body("fullName").trim().isLength({ min: 2 }).withMessage("Họ tên tối thiểu 2 ký tự"),
        body("email")
            .isEmail()
            .withMessage("Email không hợp lệ")
            .normalizeEmail()
            .custom(isSchoolEmail)
            .withMessage(`Email phải có đuôi @${EMAIL_DOMAIN}`),
        body("role").isIn(["admin", "teacher", "student"]).withMessage("Vai trò không hợp lệ"),
        body("userCode")
            .optional({ values: "falsy" })
            .matches(/^[A-Za-z0-9._-]{3,20}$/)
            .withMessage("Mã số 3-20 ký tự: chữ, số, dấu chấm, gạch dưới hoặc gạch ngang"),
    ],
    validate,
    createUser
);

router.post(
    "/bulk",
    [body("users").isArray({ min: 1, max: 100 }).withMessage("File phải có từ 1 đến 100 dòng")],
    validate,
    bulkCreateUsers
);

router.get("/:id", getUserById);

router.patch(
    "/:id/status",
    [body("isActive").isBoolean().withMessage("isActive phải là true hoặc false")],
    validate,
    updateUserStatus
);

router.patch(
    "/:id/role",
    [body("role").isIn(["admin", "teacher", "student"]).withMessage("Vai trò không hợp lệ")],
    validate,
    updateUserRole
);

router.patch(
    "/:id/info",
    [
        body("fullName").optional().trim().isLength({ min: 2 }).withMessage("Họ tên tối thiểu 2 ký tự"),
        body("userCode")
            .optional({ values: "falsy" })
            .matches(/^[A-Za-z0-9._-]{3,20}$/)
            .withMessage("Mã số 3-20 ký tự: chữ, số, dấu chấm, gạch dưới hoặc gạch ngang"),
    ],
    validate,
    updateUserInfo
);

router.post("/:id/reset-password", resetUserPassword);

router.delete("/:id", deleteUser);

export default router;