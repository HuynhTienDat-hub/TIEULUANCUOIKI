import { useState } from "react";
import { getErrorMessage } from "../api/axios";
import FormInput from "./FormInput";
import Alert from "./Alert";

const AnnouncementForm = ({ initial, submitLabel, onSubmit, onCancel }) => {
    const [values, setValues] = useState({
        title: initial?.title || "",
        content: initial?.content || "",
        pinned: initial?.pinned || false,
    });
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSaving(true);
        try {
            await onSubmit({
                title: values.title.trim(),
                content: values.content.trim(),
                pinned: values.pinned,
            });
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
                label="Tiêu đề"
                id="announcement-title"
                name="title"
                value={values.title}
                onChange={handleChange}
                required
                maxLength={150}
            />

            <div>
                <label htmlFor="announcement-content" className="mb-1 block text-sm font-medium text-slate-700">
                    Nội dung
                </label>
                <textarea
                    id="announcement-content"
                    name="content"
                    rows={5}
                    maxLength={5000}
                    value={values.content}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                    type="checkbox"
                    checked={values.pinned}
                    onChange={(e) => setValues({ ...values, pinned: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300"
                />
                Ghim lên đầu danh sách
            </label>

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

export default AnnouncementForm;