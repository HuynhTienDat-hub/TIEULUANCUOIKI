import { useState } from "react";
import { getErrorMessage } from "../api/axios";
import FormInput from "./FormInput";
import Alert from "./Alert";

const LessonForm = ({ initial, submitLabel, onSubmit, onCancel }) => {
    const [values, setValues] = useState({
        title: initial?.title || "",
        content: initial?.content || "",
        videoUrl: initial?.videoUrl || "",
        order: initial?.order ?? "",
    });
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSaving(true);

        const payload = {
            title: values.title.trim(),
            content: values.content,
            videoUrl: values.videoUrl.trim(),
        };
        if (values.order !== "") payload.order = Number(values.order);

        try {
            await onSubmit(payload);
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
                label="Tên bài học"
                id="lesson-title"
                name="title"
                value={values.title}
                onChange={handleChange}
                required
            />

            <div>
                <label htmlFor="lesson-content" className="mb-1 block text-sm font-medium text-slate-700">
                    Nội dung
                </label>
                <textarea
                    id="lesson-content"
                    name="content"
                    rows={4}
                    value={values.content}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                    <FormInput
                        label="Link video (YouTube hoặc link khác)"
                        id="lesson-video"
                        name="videoUrl"
                        type="url"
                        value={values.videoUrl}
                        onChange={handleChange}
                        placeholder="https://..."
                    />
                </div>
                <FormInput
                    label="Thứ tự"
                    id="lesson-order"
                    name="order"
                    type="number"
                    min="0"
                    value={values.order}
                    onChange={handleChange}
                    placeholder="Tự động"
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

export default LessonForm;