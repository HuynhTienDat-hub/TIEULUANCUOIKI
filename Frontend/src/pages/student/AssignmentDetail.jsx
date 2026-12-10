import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import { formatDateTime } from "../../utils/format";
import { downloadSubmissionFile } from "../../utils/download";
import StatusBadge from "../../components/StatusBadge";
import Spinner from "../../components/Spinner";
import Alert from "../../components/Alert";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPT = ".pdf,.doc,.docx,.zip,.txt,.jpg,.jpeg,.png";

const AssignmentDetail = () => {
    const { id } = useParams();
    const fileInputRef = useRef(null);

    const [assignment, setAssignment] = useState(null);
    const [submission, setSubmission] = useState(null);
    const [pastDue, setPastDue] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [text, setText] = useState("");
    const [file, setFile] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        let ignore = false;

        Promise.all([api.get(`/assignments/${id}`), api.get("/submissions/my")])
            .then(([assignmentRes, submissionsRes]) => {
                if (ignore) return;
                const a = assignmentRes.data.data;
                const mine = submissionsRes.data.data.find((s) => s.assignment._id === id) || null;

                setAssignment(a);
                setSubmission(mine);
                setText(mine?.textContent || "");
                setPastDue(new Date(a.dueDate) < new Date());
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

    const handleFileChange = (e) => {
        const selected = e.target.files[0] || null;
        if (selected && selected.size > MAX_FILE_SIZE) {
            setError("File vượt quá 10 MB");
            e.target.value = "";
            setFile(null);
            return;
        }
        setError("");
        setFile(selected);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!text.trim() && !file) {
            setError("Vui lòng nhập nội dung hoặc đính kèm file");
            return;
        }

        const formData = new FormData();
        formData.append("assignmentId", id);
        formData.append("textContent", text);
        if (file) formData.append("file", file);

        setSubmitting(true);
        try {
            const { data } = await api.post("/submissions", formData);
            setSubmission(data.data);
            setSuccess(data.message);
            setFile(null);
            if (fileInputRef.current) fileInputRef.current.value = "";
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    const handleDownload = async () => {
        setError("");
        try {
            await downloadSubmissionFile(submission._id, submission.fileName);
        } catch (err) {
            setError(err.message);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center py-20">
                <Spinner />
            </div>
        );
    }

    if (!assignment) {
        return (
            <div>
                <Alert type="error">{error || "Không tìm thấy bài tập"}</Alert>
                <Link
                    to="/student/assignments"
                    className="mt-4 inline-block font-medium text-indigo-600 hover:underline"
                >
                    Về danh sách bài tập
                </Link>
            </div>
        );
    }

    const isGraded = submission?.status === "graded";
    const canSubmit = !pastDue && !isGraded;
    const status = isGraded ? "graded" : submission ? "submitted" : pastDue ? "overdue" : "pending";

    return (
        <div className="space-y-6">
            <Link to="/student/assignments" className="text-sm text-indigo-600 hover:underline">
                ← Danh sách bài tập
            </Link>

            {/* Đề bài */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-bold">{assignment.title}</h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Khóa học:{" "}
                            <Link
                                to={`/courses/${assignment.course._id}`}
                                className="font-medium text-indigo-600 hover:underline"
                            >
                                {assignment.course.title}
                            </Link>
                        </p>
                    </div>
                    <StatusBadge status={status} />
                </div>

                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                    <div>
                        <dt className="text-slate-500">Hạn nộp</dt>
                        <dd className="font-medium">{formatDateTime(assignment.dueDate)}</dd>
                    </div>
                    <div>
                        <dt className="text-slate-500">Điểm tối đa</dt>
                        <dd className="font-medium">{assignment.maxScore}</dd>
                    </div>
                </dl>

                {assignment.description && (
                    <p className="mt-5 whitespace-pre-line text-slate-700">{assignment.description}</p>
                )}
            </section>

            {/* Kết quả chấm */}
            {isGraded && (
                <section className="rounded-2xl border border-green-200 bg-green-50 p-6">
                    <h2 className="font-semibold text-green-800">Kết quả</h2>
                    <p className="mt-2 text-3xl font-bold text-green-700">
                        {submission.score}/{assignment.maxScore}
                    </p>
                    {submission.feedback && (
                        <p className="mt-3 whitespace-pre-line text-sm text-slate-700">
                            <span className="font-medium">Nhận xét: </span>
                            {submission.feedback}
                        </p>
                    )}
                    <p className="mt-2 text-xs text-slate-500">Chấm lúc {formatDateTime(submission.gradedAt)}</p>
                </section>
            )}

            {/* Bài nộp */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold">Bài nộp của bạn</h2>

                <div className="mt-3 space-y-3">
                    <Alert type="error">{error}</Alert>
                    <Alert type="success">{success}</Alert>
                </div>

                {submission && (
                    <p className="mt-3 text-xs text-slate-500">
                        Nộp lúc {formatDateTime(submission.updatedAt)}
                    </p>
                )}

                {submission?.fileUrl && (
                    <button
                        onClick={handleDownload}
                        className="mt-3 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                    >
                        Tải file đã nộp: {submission.fileName || "bài nộp"}
                    </button>
                )}

                {canSubmit ? (
                    <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                        <div>
                            <label htmlFor="text" className="mb-1 block text-sm font-medium text-slate-700">
                                Nội dung bài làm
                            </label>
                            <textarea
                                id="text"
                                rows={6}
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                                placeholder="Nhập nội dung bài làm..."
                            />
                        </div>

                        <div>
                            <label htmlFor="file" className="mb-1 block text-sm font-medium text-slate-700">
                                Đính kèm file (không bắt buộc)
                            </label>
                            <input
                                id="file"
                                ref={fileInputRef}
                                type="file"
                                accept={ACCEPT}
                                onChange={handleFileChange}
                                className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
                            />
                            <p className="mt-1 text-xs text-slate-500">
                                PDF, Word, ZIP, TXT, JPG, PNG. Tối đa 10 MB.
                                {submission?.fileUrl && " Chọn file mới sẽ thay thế file đã nộp."}
                            </p>
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                        >
                            {submitting ? "Đang nộp..." : submission ? "Nộp lại" : "Nộp bài"}
                        </button>
                    </form>
                ) : (
                    <div className="mt-4">
                        {!submission && pastDue && <Alert type="error">Đã quá hạn nộp bài.</Alert>}
                        {submission?.textContent && (
                            <p className="whitespace-pre-line rounded-lg bg-slate-50 p-4 text-sm text-slate-700">
                                {submission.textContent}
                            </p>
                        )}
                        {isGraded && (
                            <p className="mt-3 text-xs text-slate-500">Bài đã được chấm, không thể nộp lại.</p>
                        )}
                    </div>
                )}
            </section>
        </div>
    );
};

export default AssignmentDetail;