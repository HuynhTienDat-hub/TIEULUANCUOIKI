import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../api/axios";
import FormInput from "../components/FormInput";
import Alert from "../components/Alert";

const Register = () => {
    const { user, register } = useAuth();
    const [form, setForm] = useState({
        fullName: "",
        email: "",
        password: "",
        confirmPassword: "",
        role: "student",
    });
    const [errors, setErrors] = useState({});
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    if (user) return <Navigate to={`/${user.role}`} replace />;

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const validate = () => {
        const next = {};
        if (form.fullName.trim().length < 2) next.fullName = "Họ tên tối thiểu 2 ký tự";
        if (form.password.length < 6) next.password = "Mật khẩu tối thiểu 6 ký tự";
        if (form.confirmPassword !== form.password) next.confirmPassword = "Mật khẩu xác nhận không khớp";
        setErrors(next);
        return Object.keys(next).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        if (!validate()) return;

        setSubmitting(true);
        try {
            await register({
                fullName: form.fullName.trim(),
                email: form.email,
                password: form.password,
                role: form.role,
            });
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="mx-auto flex max-w-md flex-col px-4 py-12">
            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                <h1 className="mb-1 text-2xl font-bold">Tạo tài khoản</h1>
                <p className="mb-6 text-sm text-slate-500">Bắt đầu học tập hoặc giảng dạy cùng ClassHub</p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <Alert type="error">{error}</Alert>
                    <FormInput
                        label="Họ và tên"
                        id="fullName"
                        name="fullName"
                        value={form.fullName}
                        onChange={handleChange}
                        error={errors.fullName}
                        required
                    />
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
                        error={errors.password}
                        required
                        autoComplete="new-password"
                    />
                    <FormInput
                        label="Xác nhận mật khẩu"
                        id="confirmPassword"
                        name="confirmPassword"
                        type="password"
                        value={form.confirmPassword}
                        onChange={handleChange}
                        error={errors.confirmPassword}
                        required
                        autoComplete="new-password"
                    />

                    <div>
                        <label htmlFor="role" className="mb-1 block text-sm font-medium text-slate-700">
                            Bạn là
                        </label>
                        <select
                            id="role"
                            name="role"
                            value={form.role}
                            onChange={handleChange}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                            <option value="student">Sinh viên</option>
                            <option value="teacher">Giảng viên</option>
                        </select>
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full rounded-lg bg-indigo-600 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                    >
                        {submitting ? "Đang tạo tài khoản..." : "Đăng ký"}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-slate-500">
                    Đã có tài khoản?{" "}
                    <Link to="/login" className="font-medium text-indigo-600 hover:underline">
                        Đăng nhập
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Register;