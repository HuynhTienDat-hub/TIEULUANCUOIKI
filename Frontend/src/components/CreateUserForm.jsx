import { useState } from "react";
import { getErrorMessage } from "../api/axios";
import { EMAIL_DOMAIN } from "../config";
import FormInput from "./FormInput";
import Alert from "./Alert";

const CreateUserForm = ({ onSubmit, onCancel }) => {
    const [values, setValues] = useState({ fullName: "", localPart: "", role: "student", userCode: "" });
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        let localPart = values.localPart.trim().toLowerCase();
        const suffix = `@${EMAIL_DOMAIN}`;
        // Nếu dán cả email đầy đủ thì tự bỏ phần đuôi
        if (localPart.endsWith(suffix)) localPart = localPart.slice(0, -suffix.length);
        if (!/^[a-z0-9._-]+$/.test(localPart)) {
            setError("Phần tên email chỉ gồm chữ cái, số, dấu chấm, gạch dưới hoặc gạch ngang");
            return;
        }

        setSaving(true);
        try {
            await onSubmit({
                fullName: values.fullName.trim(),
                email: `${localPart}@${EMAIL_DOMAIN}`,
                role: values.role,
                userCode: values.userCode.trim() || undefined,
            });
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
            <h2 className="font-semibold">Cấp tài khoản mới</h2>
            <Alert type="error">{error}</Alert>

            <FormInput
                label="Họ và tên"
                id="new-fullName"
                name="fullName"
                value={values.fullName}
                onChange={handleChange}
                required
            />

            <FormInput
                label="Mã số sinh viên / giảng viên (không bắt buộc)"
                id="new-userCode"
                name="userCode"
                value={values.userCode}
                onChange={handleChange}
                maxLength={20}
            />

            <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                    <label htmlFor="new-email" className="mb-1 block text-sm font-medium text-slate-700">
                        Email nhà trường
                    </label>
                    <div className="flex">
                        <input
                            id="new-email"
                            name="localPart"
                            value={values.localPart}
                            onChange={handleChange}
                            required
                            placeholder="ten.nguoidung"
                            className="min-w-0 flex-1 rounded-l-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <span className="rounded-r-lg border border-l-0 border-slate-300 bg-slate-100 px-3 py-2 text-sm text-slate-600">
                            @{EMAIL_DOMAIN}
                        </span>
                    </div>
                </div>

                <div>
                    <label htmlFor="new-role" className="mb-1 block text-sm font-medium text-slate-700">
                        Vai trò
                    </label>
                    <select
                        id="new-role"
                        name="role"
                        value={values.role}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                        <option value="student">Sinh viên</option>
                        <option value="teacher">Giảng viên</option>
                        <option value="admin">Quản trị viên</option>
                    </select>
                </div>
            </div>

            <div className="flex gap-3">
                <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                    {saving ? "Đang cấp..." : "Cấp tài khoản"}
                </button>
                <button
                    type="button"
                    onClick={onCancel}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                    Hủy
                </button>
            </div>
        </form>
    );
};

export default CreateUserForm;