import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../api/axios";
import FormInput from "../components/FormInput";
import Alert from "../components/Alert";

const ChangePassword = () => {
    const { user, changePassword } = useAuth();
    const navigate = useNavigate();
    const forced = user.mustChangePassword;

    const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
    const [errors, setErrors] = useState({});
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const validate = () => {
        const next = {};
        const pw = form.newPassword;
        if (pw.length < 8 || !/[A-Za-z]/.test(pw) || !/\d/.test(pw)) {
            next.newPassword = "Tối thiểu 8 ký tự, gồm cả chữ cái và chữ số";
        } else if (pw === form.currentPassword) {
            next.newPassword = "Mật khẩu mới phải khác mật khẩu hiện tại";
        }
        if (form.confirmPassword !== pw) next.confirmPassword = "Mật khẩu xác nhận không khớp";
        setErrors(next);
        return Object.keys(next).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        if (!validate()) return;

        setSubmitting(true);
        try {
            const updated = await changePassword(form.currentPassword, form.newPassword);
            navigate(`/${updated.role}`, { replace: true });
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="mx-auto flex max-w-md flex-col px-4 py-12">
            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                <h1 className="mb-1 text-2xl font-bold">Đổi mật khẩu</h1>
                <p className="mb-6 text-sm text-slate-500">{user.email}</p>

                {forced && (
                    <div className="mb-4">
                        <Alert type="info">
                            Tài khoản của bạn đang dùng mật khẩu tạm thời. Hãy đặt mật khẩu mới để tiếp tục sử dụng
                            hệ thống.
                        </Alert>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <Alert type="error">{error}</Alert>
                    <FormInput
                        label={forced ? "Mật khẩu tạm thời" : "Mật khẩu hiện tại"}
                        id="currentPassword"
                        name="currentPassword"
                        type="password"
                        value={form.currentPassword}
                        onChange={handleChange}
                        required
                        autoComplete="current-password"
                    />
                    <FormInput
                        label="Mật khẩu mới"
                        id="newPassword"
                        name="newPassword"
                        type="password"
                        value={form.newPassword}
                        onChange={handleChange}
                        error={errors.newPassword}
                        required
                        autoComplete="new-password"
                    />
                    <FormInput
                        label="Xác nhận mật khẩu mới"
                        id="confirmPassword"
                        name="confirmPassword"
                        type="password"
                        value={form.confirmPassword}
                        onChange={handleChange}
                        error={errors.confirmPassword}
                        required
                        autoComplete="new-password"
                    />
                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full rounded-lg bg-indigo-600 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                    >
                        {submitting ? "Đang lưu..." : "Đổi mật khẩu"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChangePassword;