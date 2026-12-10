import mongoose from "mongoose";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
import asyncHandler from "../utils/asyncHandler.js";
import { removeSubmissionFiles, removeUploadedFile } from "../utils/file.js";
import { generateTempPassword } from "../utils/generatePassword.js";
import { EMAIL_DOMAIN, isSchoolEmail } from "../config/constants.js";
import { deleteQuestionsWhere, deleteAnswersWhere } from "../utils/cleanup.js";
import { logAudit } from "../utils/logAudit.js";

const checkId = (id, res) => {
    if (!mongoose.isValidObjectId(id)) {
        res.status(400);
        throw new Error("ID không hợp lệ");
    }
};

// GET /api/users?search=&role=&page=1&limit=10
export const getUsers = asyncHandler(async (req, res) => {
    const { search, role, page = 1, limit = 10 } = req.query;
    const filter = {};

    if (role) filter.role = role;
    if (search) {
        const keyword = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        filter.$or = [
            { fullName: { $regex: keyword, $options: "i" } },
            { email: { $regex: keyword, $options: "i" } },
        ];
    }

    const pageNum = Math.max(parseInt(page) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit) || 10, 1), 100);

    const [users, total] = await Promise.all([
        User.find(filter)
            .sort({ createdAt: -1 })
            .skip((pageNum - 1) * limitNum)
            .limit(limitNum),
        User.countDocuments(filter),
    ]);

    res.json({
        success: true,
        data: users,
        pagination: {
            page: pageNum,
            limit: limitNum,
            total,
            totalPages: Math.ceil(total / limitNum),
        },
    });
});

// GET /api/users/:id
export const getUserById = asyncHandler(async (req, res) => {
    checkId(req.params.id, res);
    const user = await User.findById(req.params.id);
    if (!user) {
        res.status(404);
        throw new Error("Không tìm thấy người dùng");
    }
    res.json({ success: true, data: user });
});

// PATCH /api/users/:id/status  { "isActive": false }
export const updateUserStatus = asyncHandler(async (req, res) => {
    checkId(req.params.id, res);

    if (req.params.id === req.user._id.toString()) {
        res.status(400);
        throw new Error("Không thể tự khóa tài khoản của chính mình");
    }

    const user = await User.findById(req.params.id);
    if (!user) {
        res.status(404);
        throw new Error("Không tìm thấy người dùng");
    }

    user.isActive = Boolean(req.body.isActive);
    await user.save();

    await logAudit(req, "user.status_changed", {
        targetType: "user",
        targetId: user._id,
        targetLabel: user.email,
        details: user.isActive ? "Mở khóa tài khoản" : "Khóa tài khoản",
    });

    res.json({
        success: true,
        message: user.isActive ? "Đã mở khóa tài khoản" : "Đã khóa tài khoản",
        data: user,
    });
});

// PATCH /api/users/:id/role  { "role": "teacher" }
export const updateUserRole = asyncHandler(async (req, res) => {
    checkId(req.params.id, res);

    if (req.params.id === req.user._id.toString()) {
        res.status(400);
        throw new Error("Không thể tự đổi vai trò của chính mình");
    }

    const user = await User.findById(req.params.id);
    if (!user) {
        res.status(404);
        throw new Error("Không tìm thấy người dùng");
    }

    const oldRole = user.role;
    user.role = req.body.role;
    await user.save();

    await logAudit(req, "user.role_changed", {
        targetType: "user",
        targetId: user._id,
        targetLabel: user.email,
        details: `${oldRole} → ${user.role}`,
    });

    res.json({ success: true, message: "Đã cập nhật vai trò", data: user });
});

// DELETE /api/users/:id
export const deleteUser = asyncHandler(async (req, res) => {
    checkId(req.params.id, res);

    if (req.params.id === req.user._id.toString()) {
        res.status(400);
        throw new Error("Không thể tự xóa tài khoản của chính mình");
    }

    const user = await User.findById(req.params.id);
    if (!user) {
        res.status(404);
        throw new Error("Không tìm thấy người dùng");
    }

    if (user.role === "student") {
        await removeSubmissionFiles({ student: user._id });
    }

    await deleteQuestionsWhere({ author: user._id });
    await deleteAnswersWhere({ author: user._id });
    await Notification.deleteMany({ user: user._id });

    await removeUploadedFile(user.avatar);
    await user.deleteOne();

    await logAudit(req, "user.deleted", {
        targetType: "user",
        targetId: user._id,
        targetLabel: user.email,
        details: `Vai trò: ${user.role}`,
    });

    res.json({ success: true, message: "Đã xóa người dùng" });
});

// POST /api/users  { fullName, email, role, userCode? }  (admin cấp tài khoản)
export const createUser = asyncHandler(async (req, res) => {
    const { fullName, email, role } = req.body;
    const userCode = req.body.userCode?.trim().toUpperCase() || undefined;

    if (await User.exists({ email })) {
        res.status(400);
        throw new Error("Email đã được sử dụng");
    }
    if (userCode && (await User.exists({ userCode }))) {
        res.status(400);
        throw new Error("Mã số đã được sử dụng");
    }

    const tempPassword = generateTempPassword();
    const user = await User.create({
        fullName,
        email,
        role,
        userCode,
        password: tempPassword,
        mustChangePassword: true,
    });

    await logAudit(req, "user.created", {
        targetType: "user",
        targetId: user._id,
        targetLabel: user.email,
        details: `Vai trò: ${role}`,
    });

    // tempPassword chỉ trả về đúng lần này, hệ thống không lưu bản gốc
    res.status(201).json({
        success: true,
        message: "Đã cấp tài khoản",
        data: user,
        tempPassword,
    });
});

// POST /api/users/:id/reset-password  (admin)
export const resetUserPassword = asyncHandler(async (req, res) => {
    checkId(req.params.id, res);

    if (req.params.id === req.user._id.toString()) {
        res.status(400);
        throw new Error("Hãy dùng chức năng Đổi mật khẩu cho tài khoản của chính bạn");
    }

    const user = await User.findById(req.params.id);
    if (!user) {
        res.status(404);
        throw new Error("Không tìm thấy người dùng");
    }

    const tempPassword = generateTempPassword();
    user.password = tempPassword;
    user.mustChangePassword = true;
    await user.save();

    await logAudit(req, "user.password_reset", {
        targetType: "user",
        targetId: user._id,
        targetLabel: user.email,
    });

    res.json({ success: true, message: "Đã đặt lại mật khẩu", tempPassword });
});

// PATCH /api/users/:id/info  { fullName?, userCode? }  (admin)
export const updateUserInfo = asyncHandler(async (req, res) => {
    checkId(req.params.id, res);

    const user = await User.findById(req.params.id);
    if (!user) {
        res.status(404);
        throw new Error("Không tìm thấy người dùng");
    }

    const { fullName, userCode } = req.body;
    if (fullName !== undefined) user.fullName = fullName;

    if (userCode !== undefined) {
        const code = userCode.trim().toUpperCase();
        if (code) {
            const duplicate = await User.exists({ userCode: code, _id: { $ne: user._id } });
            if (duplicate) {
                res.status(400);
                throw new Error("Mã số đã được sử dụng");
            }
            user.userCode = code;
        } else {
            user.userCode = undefined; // để trống nghĩa là xóa mã số
        }
    }

    await user.save();

    await logAudit(req, "user.info_updated", {
        targetType: "user",
        targetId: user._id,
        targetLabel: user.email,
        details: `Họ tên: ${user.fullName}; Mã số: ${user.userCode || "(trống)"}`,
    });

    res.json({ success: true, message: "Đã cập nhật thông tin", data: user });
});

// POST /api/users/bulk  { users: [{ fullName, email, role, userCode }] }  (admin, tối đa 100 dòng)
export const bulkCreateUsers = asyncHandler(async (req, res) => {
    const rows = req.body.users;
    const results = [];
    const seenEmails = new Set();
    const seenCodes = new Set();

    for (let i = 0; i < rows.length; i++) {
        const raw = rows[i] || {};
        const fullName = String(raw.fullName || "").trim();
        const email = String(raw.email || "").trim().toLowerCase();
        const role = raw.role || "student";
        const userCode = String(raw.userCode || "").trim().toUpperCase() || undefined;
        const base = { row: i + 1, fullName, email, role, userCode: userCode || "" };

        let error = "";
        if (fullName.length < 2) error = "Họ tên tối thiểu 2 ký tự";
        else if (!/^\S+@\S+\.\S+$/.test(email)) error = "Email không hợp lệ";
        else if (!isSchoolEmail(email)) error = `Email phải có đuôi @${EMAIL_DOMAIN}`;
        else if (!["student", "teacher"].includes(role)) {
            error = "Chỉ cấp hàng loạt cho sinh viên hoặc giảng viên";
        } else if (userCode && !/^[A-Z0-9._-]{3,20}$/.test(userCode)) error = "Mã số không hợp lệ";
        else if (seenEmails.has(email)) error = "Email bị lặp trong file";
        else if (userCode && seenCodes.has(userCode)) error = "Mã số bị lặp trong file";
        else if (await User.exists({ email })) error = "Email đã được sử dụng";
        else if (userCode && (await User.exists({ userCode }))) error = "Mã số đã được sử dụng";

        if (error) {
            results.push({ ...base, status: "error", error });
            continue;
        }

        seenEmails.add(email);
        if (userCode) seenCodes.add(userCode);

        const tempPassword = generateTempPassword();
        try {
            await User.create({
                fullName,
                email,
                role,
                userCode,
                password: tempPassword,
                mustChangePassword: true,
            });
            results.push({ ...base, status: "created", tempPassword });
        } catch (err) {
            results.push({ ...base, status: "error", error: err.message });
        }
    }

    const created = results.filter((r) => r.status === "created").length;

    await logAudit(req, "user.bulk_created", {
        targetType: "user",
        details: `Cấp ${created}/${results.length} tài khoản`,
    });

    res.json({
        success: true,
        message: `Đã cấp ${created}/${results.length} tài khoản`,
        results,
    });
});