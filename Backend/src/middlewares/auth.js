import jwt from "jsonwebtoken";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";

// Token được phát hành trước lần đổi mật khẩu gần nhất thì không còn hợp lệ
const isStaleToken = (decoded, user) =>
    user.passwordChangedAt &&
    decoded.iat < Math.floor(user.passwordChangedAt.getTime() / 1000);

// Đặt trước protect ở các route cho phép tài khoản đang dùng mật khẩu tạm thời
export const allowTempPassword = (req, res, next) => {
    req.allowTempPassword = true;
    next();
};

// Yêu cầu đăng nhập
export const protect = asyncHandler(async (req, res, next) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
        res.status(401);
        throw new Error("Chưa đăng nhập");
    }

    let decoded;
    try {
        decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
    } catch {
        res.status(401);
        throw new Error("Token không hợp lệ hoặc đã hết hạn");
    }

    const user = await User.findById(decoded.id);
    if (!user) {
        res.status(401);
        throw new Error("Tài khoản không tồn tại");
    }
    if (!user.isActive) {
        res.status(403);
        throw new Error("Tài khoản đã bị khóa");
    }
    if (isStaleToken(decoded, user)) {
        res.status(401);
        throw new Error("Mật khẩu đã thay đổi, vui lòng đăng nhập lại");
    }
    if (user.mustChangePassword && !req.allowTempPassword) {
        res.status(403);
        throw new Error("Bạn cần đổi mật khẩu trước khi tiếp tục");
    }

    req.user = user;
    next();
});

// Giới hạn theo vai trò: authorize("admin", "teacher")
export const authorize = (...roles) => (req, res, next) => {
    if (!roles.includes(req.user.role)) {
        res.status(403);
        return next(new Error("Bạn không có quyền thực hiện hành động này"));
    }
    next();
};

// Không bắt buộc đăng nhập: có token hợp lệ thì gắn req.user, không thì bỏ qua
export const optionalAuth = asyncHandler(async (req, res, next) => {
    const header = req.headers.authorization;
    if (header && header.startsWith("Bearer ")) {
        try {
            const decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
            const user = await User.findById(decoded.id);
            if (user && user.isActive && !isStaleToken(decoded, user)) req.user = user;
        } catch {
            // token sai thì coi như khách
        }
    }
    next();
});