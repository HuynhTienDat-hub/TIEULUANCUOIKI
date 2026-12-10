import { useState } from "react";
import { getErrorMessage } from "../api/axios";
import FormInput from "./FormInput";
import Alert from "./Alert";

const EditUserForm = ({ user, onSubmit, onCancel }) => {
    const [values, setValues] = useState({ fullName: user.fullName, userCode: user.userCode || "" });
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSaving(true);
        try {
            await onSubmit({ fullName: values.fullName.trim(), userCode: values.userCode.trim() });
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
            <h2 className="font-semibold">Sửa thông tin: {user.email}</h2>
            <Alert type="error">{error}</Alert>

            <div className="grid gap-4 sm:grid-cols-2">
                <FormInput
                    label="Họ và tên"
                    id="edit-fullName"
                    name="fullName"
                    value={values.fullName}
                    onChange={handleChange}
                    required
                />
                <FormInput
                    label="Mã số (để trống nếu không có)"
                    id="edit-userCode"
                    name="userCode"
                    value={values.userCode}
                    onChange={handleChange}
                    maxLength={20}
                />
            </div>

            <div className="flex gap-3">
                <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                    {saving ? "Đang lưu..." : "Lưu thông tin"}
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

export default EditUserForm;