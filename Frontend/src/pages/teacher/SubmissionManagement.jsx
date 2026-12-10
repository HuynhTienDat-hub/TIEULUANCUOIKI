import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import { formatDateTime } from "../../utils/format";
import StatusBadge from "../../components/StatusBadge";
import StatCard from "../../components/StatCard";
import Spinner from "../../components/Spinner";
import Alert from "../../components/Alert";

const SubmissionManagement = () => {
    const { id } = useParams();
    const [assignment, setAssignment] = useState(null);
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let ignore = false;

        Promise.all([api.get(`/assignments/${id}`), api.get(`/submissions/assignment/${id}`)])
            .then(([assignmentRes, submissionsRes]) => {
                if (ignore) return;
                setAssignment(assignmentRes.data.data);
                setSubmissions(submissionsRes.data.data);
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
                <Alert type="error">{error || "Không tải được bài tập"}</Alert>
                <Link
                    to="/teacher/courses"
                    className="mt-4 inline-block font-medium text-indigo-600 hover:underline"
                >
                    Về danh sách khóa học
                </Link>
            </div>
        );
    }

    const gradedCount = submissions.filter((s) => s.status === "graded").length;

    return (
        <div>
            <Link
                to={`/teacher/courses/${assignment.course._id}/assignments`}
                className="text-sm text-indigo-600 hover:underline"
            >
                ← Bài tập của khóa học
            </Link>
            <h1 className="mt-2 text-2xl font-bold">{assignment.title}</h1>
            <p className="mb-6 text-slate-500">
                {assignment.course.title} · Hạn nộp: {formatDateTime(assignment.dueDate)} · Điểm tối đa:{" "}
                {assignment.maxScore}
            </p>

            <Alert type="error">{error}</Alert>

            <div className="mb-6 grid gap-4 sm:grid-cols-3">
                <StatCard label="Bài đã nộp" value={submissions.length} />
                <StatCard label="Đã chấm" value={gradedCount} />
                <StatCard label="Chờ chấm" value={submissions.length - gradedCount} />
            </div>

            {submissions.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
                    Chưa có sinh viên nào nộp bài.
                </p>
            ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                    <table className="w-full min-w-176 text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                            <tr>
                                <th className="px-4 py-3 font-medium">Sinh viên</th>
                                <th className="px-4 py-3 font-medium">Nộp lúc</th>
                                <th className="px-4 py-3 font-medium">File</th>
                                <th className="px-4 py-3 font-medium">Trạng thái</th>
                                <th className="px-4 py-3 font-medium">Điểm</th>
                                <th className="px-4 py-3 font-medium">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {submissions.map((s) => (
                                <tr key={s._id}>
                                    <td className="px-4 py-3">
                                        <p className="font-medium text-slate-900">{s.student.fullName}</p>
                                        <p className="text-xs text-slate-500">
                                            {s.student.userCode ? `${s.student.userCode} · ` : ""}
                                            {s.student.email}
                                        </p>
                                    </td>
                                    <td className="px-4 py-3 text-slate-600">{formatDateTime(s.updatedAt)}</td>
                                    <td className="px-4 py-3 text-slate-600">{s.fileUrl ? "Có" : "Không"}</td>
                                    <td className="px-4 py-3">
                                        <StatusBadge status={s.status} />
                                    </td>
                                    <td className="px-4 py-3 font-semibold">
                                        {s.status === "graded" ? `${s.score}/${assignment.maxScore}` : "—"}
                                    </td>
                                    <td className="px-4 py-3">
                                        <Link
                                            to={`/teacher/submissions/${s._id}/grade`}
                                            className="font-medium text-indigo-600 hover:underline"
                                        >
                                            {s.status === "graded" ? "Sửa điểm" : "Chấm điểm"}
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default SubmissionManagement;