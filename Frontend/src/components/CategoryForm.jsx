import { useState } from "react";
import { getErrorMessage } from "../api/axios";
import FormInput from "./FormInput";
import Alert from "./Alert";

const CategoryForm = ({ initial, submitLabel, onSubmit, onCancel }) => {
    const [values, setValues] = useState({
        name: initial?.name || "",
        description: initial?.description || "",
    });
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSaving(true);
        try {
            await onSubmit({ name: values.name.trim(), description: values.description });
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
            <Alert type="error">{error}</Alert>

            <FormInput
                label="Tên danh mục"
                id="category-name"
                name="name"
                value={values.name}
                onChange={handleChange}
                required
                maxLength={100}
            />

            <div>
                <label htmlFor="category-description" className="mb-1 block text-sm font-medium text-slate-700">
                    Mô tả
                </label>
                <textarea
                    id="category-description"
                    name="description"
                    rows={2}
                    maxLength={500}
                    value={values.description}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
            </div>

            <div className="flex gap-3">
                <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                    {saving ? "Đang lưu..." : submitLabel}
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

export default CategoryForm;