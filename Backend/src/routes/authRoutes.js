import express from "express";
import { body } from "express-validator";
import {
    login,
    getMe,
    changePassword,
    updateProfile,
    uploadAvatarImage,
    removeAvatar,
} from "../controllers/authController.js";
import { protect, allowTempPassword } from "../middlewares/auth.js";
import { uploadAvatar } from "../middlewares/upload.js";
import {
    loginAccountLimiter,
    loginIpLimiter,
    passwordChangeLimiter,
    uploadLimiter,
} from "../middlewares/rateLimiters.js";
import validate from "../middlewares/validate.js";

const router = express.Router();

router.post(
    "/login",
    loginIpLimiter,
    loginAccountLimiter,
    [
        body("email").isEmail().withMessage("Email không hợp lệ").normalizeEmail(),
        body("password").notEmpty().withMessage("Vui lòng nhập mật khẩu"),
    ],
    validate,
    login
);

// Hai route dưới cho phép tài khoản đang dùng mật khẩu tạm thời
router.get("/me", allowTempPassword, protect, getMe);

router.patch(
    "/change-password",
    allowTempPassword,
    protect,
    passwordChangeLimiter,
    [
        body("currentPassword").notEmpty().withMessage("Vui lòng nhập mật khẩu hiện tại"),
        body("newPassword")
            .isLength({ min: 8 })
            .withMessage("Mật khẩu mới tối thiểu 8 ký tự")
            .matches(/[A-Za-z]/)
            .withMessage("Mật khẩu mới phải có ít nhất một chữ cái")
            .matches(/\d/)
            .withMessage("Mật khẩu mới phải có ít nhất một chữ số"),
    ],
    validate,
    changePassword
);

router.patch(
    "/profile",
    protect,
    [
        body("phone")
            .optional({ values: "falsy" })
            .matches(/^(0|\+84)\d{9}$/)
            .withMessage("Số điện thoại không hợp lệ (ví dụ 0912345678)"),
        body("bio").optional().isLength({ max: 300 }).withMessage("Giới thiệu tối đa 300 ký tự"),
    ],
    validate,
    updateProfile
);

router.post("/avatar", protect, uploadLimiter, uploadAvatar, uploadAvatarImage);
router.delete("/avatar", protect, removeAvatar);

export default router;