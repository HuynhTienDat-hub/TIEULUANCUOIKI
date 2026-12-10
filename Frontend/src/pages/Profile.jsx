import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../api/axios";
import { useAuth } from "../hooks/useAuth";
import { formatDateTime } from "../utils/format";
import { roleLabel } from "../components/Navbar";
import Avatar from "../components/Avatar";
import Alert from "../components/Alert";

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const Profile = () => {
    const { user, updateUser } = useAuth();
    const fileInputRef = useRef(null);

    const [form, setForm] = useState({ phone: user.phone || "", bio: user.bio || "" });
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleAvatarChange = async (e) => {
        const file = e.target.files[0];
        e.target.value = ""; // cho phép chọn lại cùng một file
        if (!file) return;

        setError("");
        setSuccess("");
        if (!IMAGE_TYPES.includes(file.type)) {
            setError("Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP");
            return;
        }
        if (file.size > MAX_IMAGE_SIZE) {
            setError("Ảnh vượt quá 2 MB");
            return;
        }

        setUploading(true);
        try {
            const formData = new FormData();
            formData.append("avatar", file);
            const { data } = await api.post("/auth/avatar", formData);
            updateUser(data.user);
            setSuccess(data.message);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setUploading(false);
        }
    };

    const handleRemoveAvatar = async () => {
        if (!window.confirm("Xóa ảnh đại diện hiện tại?")) return;
        setError("");
        setSuccess("");
        try {
            const { data } = await api.delete("/auth/avatar");
            updateUser(data.user);
            setSuccess(data.message);
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setSaving(true);
        try {
            const { data } = await api.patch("/auth/profile", form);
            updateUser(data.user);
            setSuccess(data.message);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    const infoRows = [
        ["Họ và tên", user.fullName],
        ["Email", user.email],
        ["Vai trò", roleLabel[user.role]],
        [user.role === "student" ? "Mã số sinh viên" : "Mã số", user.userCode || "Chưa được cấp"],
        ["Ngày tạo tài khoản", formatDateTime(user.createdAt)],
    ];

    return (
        <div className="mx-auto max-w-4xl px-4 py-10">
            <h1 className="text-2xl font-bold">Hồ sơ cá nhân</h1>
            <p className="mb-6 text-slate-500">Quản lý thông tin và ảnh đại diện của bạn</p>

            <div className="mb-6 space-y-3">
                <Alert type="error">{error}</Alert>
                <Alert type="success">{success}</Alert>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                {/* Ảnh đại diện */}
                <section className="h-fit rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
                    <div className="flex justify-center">
                        <Avatar name={user.fullName} src={user.avatar} size="lg" />
                    </div>
                    <p className="mt-3 font-semibold text-slate-900">{user.fullName}</p>
                    <p className="text-sm text-slate-500">{roleLabel[user.role]}</p>

                    <div className="mt-4 flex flex-col gap-2">
                        <label className="cursor-pointer rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700">
                            {uploading ? "Đang tải lên..." : "Đổi ảnh đại diện"}
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="hidden"
                                disabled={uploading}
                                onChange={handleAvatarChange}
                            />
                        </label>
                        {user.avatar && (
                            <button
                                onClick={handleRemoveAvatar}
                                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                            >
                                Xóa ảnh
                            </button>
                        )}
                        <p className="text-xs text-slate-400">JPG, PNG hoặc WEBP, tối đa 2 MB</p>
                    </div>
                </section>

                <div className="space-y-6 md:col-span-2">
                    {/* Thông tin do nhà trường quản lý */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-lg font-semibold">Thông tin tài khoản</h2>
                        <dl className="mt-4 divide-y divide-slate-100 text-sm">
                            {infoRows.map(([label, value]) => (
                                <div key={label} className="flex flex-wrap justify-between gap-2 py-2.5">
                                    <dt className="text-slate-500">{label}</dt>
                                    <dd className="font-medium text-slate-900">{value}</dd>
                                </div>
                            ))}
                        </dl>
                        <p className="mt-3 text-xs text-slate-400">
                            Các thông tin trên do nhà trường quản lý. Nếu cần chỉnh sửa, hãy liên hệ quản trị viên.
                        </p>
                    </section>

                    {/* Thông tin liên hệ */}
                    <form
                        onSubmit={handleSubmit}
                        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                    >
                        <h2 className="text-lg font-semibold">Thông tin liên hệ</h2>

                        <div>
                            <label htmlFor="phone" className="mb-1 block text-sm font-medium text-slate-700">
                                Số điện thoại
                            </label>
                            <input
                                id="phone"
                                name="phone"
                                value={form.phone}
                                onChange={handleChange}
                                placeholder="0912345678"
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>

                        <div>
                            <label htmlFor="bio" className="mb-1 block text-sm font-medium text-slate-700">
                                Giới thiệu bản thân
                            </label>
                            <textarea
                                id="bio"
                                name="bio"
                                rows={4}
                                maxLength={300}
                                value={form.bio}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                            <p className="mt-1 text-right text-xs text-slate-400">{form.bio.length}/300</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                            >
                                {saving ? "Đang lưu..." : "Lưu thay đổi"}
                            </button>
                            <Link to="/change-password" className="text-sm font-medium text-indigo-600 hover:underline">
                                Đổi mật khẩu
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Profile;