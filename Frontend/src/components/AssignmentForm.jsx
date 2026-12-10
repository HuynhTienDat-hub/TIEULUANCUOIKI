import { useState } from "react";
import { getErrorMessage } from "../api/axios";
import { toLocalInput } from "../utils/format";
import FormInput from "./FormInput";
import Alert from "./Alert";

const AssignmentForm = ({ initial, submitLabel, onSubmit, onCancel }) => {
    const [values, setValues] = useState({
        title: initial?.title || "",
        description: initial?.description || "",
        dueDate: initial?.dueDate ? toLocalInput(initial.dueDate) : "",
        maxScore: initial?.maxScore ?? 10,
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
                description: values.description,
                dueDate: new Date(values.dueDate).toISOString(),
                maxScore: Number(values.maxScore),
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
                label="Tiêu đề bài tập"
                id="assignment-title"
                name="title"
                value={values.title}
                onChange={handleChange}
                required
            />

            <div>
                <label htmlFor="assignment-description" className="mb-1 block text-sm font-medium text-slate-700">
                    Đề bài
                </label>
                <textarea
                    id="assignment-description"
                    name="description"
                    rows={4}
                    value={values.description}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <FormInput
                    label="Hạn nộp"
                    id="assignment-due"
                    name="dueDate"
                    type="datetime-local"
                    value={values.dueDate}
                    onChange={handleChange}
                    required
                />
                <FormInput
                    label="Điểm tối đa"
                    id="assignment-max"
                    name="maxScore"
                    type="number"
                    min="1"
                    step="any"
                    value={values.maxScore}
                    onChange={handleChange}
                    required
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

export default AssignmentForm;