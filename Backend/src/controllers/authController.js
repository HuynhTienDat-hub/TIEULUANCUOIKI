import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import generateToken from "../utils/generateToken.js";
import { removeUploadedFile, removeReqFile } from "../utils/file.js";
import { logAudit } from "../utils/logAudit.js";

const userResponse = (user) => ({
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    userCode: user.userCode || "",
    phone: user.phone || "",
    bio: user.bio || "",
    mustChangePassword: user.mustChangePassword,
    createdAt: user.createdAt,
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
        await logAudit(req, "auth.login_failed", {
            actorEmail: email,
            targetLabel: email,
            details: user ? "Sai mật khẩu" : "Email không tồn tại",
        });
        res.status(401);
        throw new Error("Email hoặc mật khẩu không đúng");
    }
    if (!user.isActive) {
        await logAudit(req, "auth.login_failed", {
            actorEmail: user.email,
            targetLabel: user.email,
            details: "Tài khoản đang bị khóa",
        });
        res.status(403);
        throw new Error("Tài khoản đã bị khóa");
    }

    res.json({
        success: true,
        token: generateToken(user._id),
        user: userResponse(user),
    });
});

// GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
    res.json({ success: true, user: userResponse(req.user) });
});

// PATCH /api/auth/change-password
export const changePassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select("+password");
    if (!(await user.comparePassword(currentPassword))) {
        // Dùng 400 (không phải 401) để giao diện không tự đăng xuất người dùng
        res.status(400);
        throw new Error("Mật khẩu hiện tại không đúng");
    }
    if (currentPassword === newPassword) {
        res.status(400);
        throw new Error("Mật khẩu mới phải khác mật khẩu hiện tại");
    }

    user.password = newPassword;
    user.mustChangePassword = false;
    await user.save();

    await logAudit(req, "auth.password_changed", {
        targetType: "user",
        targetId: user._id,
        targetLabel: user.email,
    });

    res.json({
        success: true,
        message: "Đã đổi mật khẩu",
        token: generateToken(user._id), // token mới, các token cũ bị vô hiệu
        user: userResponse(user),
    });
});

// PATCH /api/auth/profile  { phone, bio }
export const updateProfile = asyncHandler(async (req, res) => {
    const user = req.user;
    const { phone, bio } = req.body;

    if (phone !== undefined) user.phone = phone;
    if (bio !== undefined) user.bio = bio;
    await user.save();

    res.json({ success: true, message: "Đã cập nhật hồ sơ", user: userResponse(user) });
});

// POST /api/auth/avatar  (form-data, field "avatar")
export const uploadAvatarImage = asyncHandler(async (req, res) => {
    try {
        if (!req.file) {
            res.status(400);
            throw new Error("Vui lòng chọn file ảnh");
        }

        const user = req.user;
        const oldAvatar = user.avatar;
        user.avatar = `/uploads/avatars/${req.file.filename}`;
        await user.save();
        await removeUploadedFile(oldAvatar);

        res.json({ success: true, message: "Đã cập nhật ảnh đại diện", user: userResponse(user) });
    } catch (err) {
        await removeReqFile(req.file);
        throw err;
    }
});

// DELETE /api/auth/avatar
export const removeAvatar = asyncHandler(async (req, res) => {
    const user = req.user;
    const oldAvatar = user.avatar;
    user.avatar = "";
    await user.save();
    await removeUploadedFile(oldAvatar);

    res.json({ success: true, message: "Đã xóa ảnh đại diện", user: userResponse(user) });
});