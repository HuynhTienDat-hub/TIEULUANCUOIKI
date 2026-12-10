import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import { formatDateTime } from "../../utils/format";
import { downloadSubmissionFile } from "../../utils/download";
import FormInput from "../../components/FormInput";
import Spinner from "../../components/Spinner";
import Alert from "../../components/Alert";

const GradeSubmission = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [submission, setSubmission] = useState(null);
    const [score, setScore] = useState("");
    const [feedback, setFeedback] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        let ignore = false;
        api
            .get(`/submissions/${id}`)
            .then((res) => {
                if (ignore) return;
                const s = res.data.data;
                setSubmission(s);
                if (s.status === "graded") {
                    setScore(String(s.score));
                    setFeedback(s.feedback || "");
                }
            })
            .catch((err) => {
                if (!ignore) setError(getErrorMessage(err));
            })
            .finally(() => {
                if (!ignore) setLoading(false);
            });
        return () => {
            ignore = true;
        };
    }, [id]);

    const handleDownload = async () => {
        setError("");
        try {
            await downloadSubmissionFile(submission._id, submission.fileName);
        } catch (err) {
            setError(err.message);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const value = Number(score);
        const max = submission.assignment.maxScore;
        if (score === "" || Number.isNaN(value) || value < 0 || value > max) {
            setError(`Điểm phải từ 0 đến ${max}`);
            return;
        }

        setSaving(true);
        try {
            await api.patch(`/submissions/${id}/grade`, { score: value, feedback });
            navigate(`/teacher/assignments/${submission.assignment._id}/submissions`);
        } catch (err) {
            setError(getErrorMessage(err));
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center py-20">
                <Spinner />
            </div>
        );
    }

    if (!submission) {
        return (
            <div>
                <Alert type="error">{error || "Không tìm thấy bài nộp"}</Alert>
                <Link
                    to="/teacher/courses"
                    className="mt-4 inline-block font-medium text-indigo-600 hover:underline"
                >
                    Về danh sách khóa học
                </Link>
            </div>
        );
    }

    const { assignment, student } = submission;

    return (
        <div className="max-w-3xl space-y-6">
            <Link
                to={`/teacher/assignments/${assignment._id}/submissions`}
                className="text-sm text-indigo-600 hover:underline"
            >
                ← Danh sách bài nộp
            </Link>

            <div>
                <h1 className="text-2xl font-bold">Chấm bài: {assignment.title}</h1>
                <p className="text-slate-500">
                    {student.fullName}
                    {student.userCode ? ` (${student.userCode})` : ""} · {student.email} · Nộp lúc{" "}
                    {formatDateTime(submission.updatedAt)}
                </p>
            </div>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-3 text-lg font-semibold">Bài làm</h2>

                {submission.textContent ? (
                    <p className="whitespace-pre-line rounded-lg bg-slate-50 p-4 text-sm text-slate-700">
                        {submission.textContent}
                    </p>
                ) : (
                    <p className="text-sm text-slate-500">Sinh viên không nhập nội dung văn bản.</p>
                )}

                {submission.fileUrl && (
                    <button
                        onClick={handleDownload}
                        className="mt-4 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                    >
                        Tải file đính kèm: {submission.fileName || "bài nộp"}
                    </button>
                )}
            </section>

            <form
                onSubmit={handleSubmit}
                className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
                <h2 className="text-lg font-semibold">Chấm điểm</h2>
                <Alert type="error">{error}</Alert>

                <div className="max-w-xs">
                    <FormInput
                        label={`Điểm (tối đa ${assignment.maxScore})`}
                        id="score"
                        type="number"
                        min="0"
                        max={assignment.maxScore}
                        step="any"
                        value={score}
                        onChange={(e) => setScore(e.target.value)}
                        required
                    />
                </div>

                <div>
                    <label htmlFor="feedback" className="mb-1 block text-sm font-medium text-slate-700">
                        Nhận xét
                    </label>
                    <textarea
                        id="feedback"
                        rows={4}
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                </div>

                <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                    {saving ? "Đang lưu..." : submission.status === "graded" ? "Cập nhật điểm" : "Lưu điểm"}
                </button>
            </form>
        </div>
    );
};

export default GradeSubmission;