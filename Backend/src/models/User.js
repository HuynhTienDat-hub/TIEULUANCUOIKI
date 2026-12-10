import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { EMAIL_DOMAIN, isSchoolEmail } from "../config/constants.js";

const userSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: [true, "Họ tên là bắt buộc"],
            trim: true,
            minlength: [2, "Họ tên tối thiểu 2 ký tự"],
            maxlength: 100,
        },

        email: {
            type: String,
            required: [true, "Email là bắt buộc"],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, "Email không hợp lệ"],
            validate: {
                validator: isSchoolEmail,
                message: `Email phải có đuôi @${EMAIL_DOMAIN}`,
            },
        },

        password: {
            type: String,
            required: [true, "Mật khẩu là bắt buộc"],
            minlength: [6, "Mật khẩu tối thiểu 6 ký tự"],
            select: false,
        },

        role: {
            type: String,
            enum: ["admin", "teacher", "student"],
            default: "student",
        },

        avatar: {
            type: String,
            default: "",
        },

        // Mã số sinh viên / giảng viên do Admin cấp (không bắt buộc, không được trùng)
        userCode: { type: String, trim: true, uppercase: true, unique: true, sparse: true, maxlength: 20 },
        phone: {
            type: String,
            trim: true,
            default: "",
            match: [/^(0|\+84)\d{9}$/, "Số điện thoại không hợp lệ"],
        },
        bio: { type: String, trim: true, default: "", maxlength: 300 },

        isActive: {
            type: Boolean,
            default: true,
        },

        // Tài khoản mới cấp hoặc vừa được đặt lại mật khẩu:
        // bắt buộc đổi mật khẩu
        mustChangePassword: {
            type: Boolean,
            default: false,
        },

        // Token phát hành trước thời điểm này không còn hợp lệ
        passwordChangedAt: {
            type: Date,
        },
    },
    {
        timestamps: true,
    }
);

// Hash password trước khi lưu vào MongoDB
userSchema.pre("save", async function () {
    // Không hash lại nếu password không thay đổi
    if (!this.isModified("password")) return;

    // Hash password bằng bcrypt
    this.password = await bcrypt.hash(this.password, 10);

    // Cập nhật thời điểm đổi mật khẩu nếu user đã tồn tại
    if (!this.isNew) {
        this.passwordChangedAt = new Date();
    }
});

// So sánh mật khẩu người dùng nhập với mật khẩu đã hash
userSchema.methods.comparePassword = function (plainPassword) {
    return bcrypt.compare(plainPassword, this.password);
};

// Không bao giờ trả mật khẩu hoặc passwordChangedAt ra ngoài API
userSchema.set("toJSON", {
    transform: (doc, ret) => {
        delete ret.password;
        delete ret.passwordChangedAt;
        delete ret.__v;

        return ret;
    },
});

export default mongoose.model("User", userSchema);