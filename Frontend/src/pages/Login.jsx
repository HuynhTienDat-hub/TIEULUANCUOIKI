import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../api/axios";
import FormInput from "../components/FormInput";
import Alert from "../components/Alert";

const Login = () => {
    const { user, login } = useAuth();
    const location = useLocation();
    const [form, setForm] = useState({ email: "", password: "" });
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // Đã đăng nhập thì chuyển về trang đang muốn vào, hoặc dashboard theo vai trò
    if (user) {
        const target = user.mustChangePassword
            ? "/change-password"
            : location.state?.from?.pathname || `/${user.role}`;
        return <Navigate to={target} replace />;
    }

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSubmitting(true);
        try {
            await login(form.email, form.password);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="mx-auto flex max-w-md flex-col px-4 py-12">
            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                <h1 className="mb-1 text-2xl font-bold">Đăng nhập</h1>
                <p className="mb-6 text-sm text-slate-500">
                    Dùng email @classhub.edu.vn do nhà trường cấp.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <Alert type="error">{error}</Alert>
                    <FormInput
                        label="Email"
                        id="email"
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={handleChange}
                        required
                        autoComplete="email"
                    />
                    <FormInput
                        label="Mật khẩu"
                        id="password"
                        name="password"
                        type="password"
                        value={form.password}
                        onChange={handleChange}
                        required
                        autoComplete="current-password"
                    />
                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full rounded-lg bg-indigo-600 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                    >
                        {submitting ? "Đang đăng nhập..." : "Đăng nhập"}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-slate-500">
                    Tài khoản do nhà trường cấp. Nếu chưa có hoặc quên mật khẩu, hãy liên hệ quản trị viên.
                </p>
            </div>
        </div>
    );
};

export default Login;