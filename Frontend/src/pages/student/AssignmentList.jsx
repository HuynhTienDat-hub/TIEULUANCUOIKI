import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import { formatDateTime } from "../../utils/format";
import StatusBadge from "../../components/StatusBadge";
import Spinner from "../../components/Spinner";
import Alert from "../../components/Alert";

const FILTERS = [
    { key: "all", label: "Tất cả" },
    { key: "pending", label: "Chưa nộp" },
    { key: "submitted", label: "Đã nộp" },
    { key: "graded", label: "Đã chấm" },
    { key: "overdue", label: "Quá hạn" },
];

const getStatus = (assignment, now) => {
    if (assignment.mySubmission) {
        return assignment.mySubmission.status === "graded" ? "graded" : "submitted";
    }
    return new Date(assignment.dueDate) < now ? "overdue" : "pending";
};

const AssignmentList = () => {
    const [assignments, setAssignments] = useState([]);
    const [filter, setFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let ignore = false;
        api
            .get("/assignments/my")
            .then((res) => {
                if (ignore) return;
                const now = new Date();
                setAssignments(res.data.data.map((a) => ({ ...a, status: getStatus(a, now) })));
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
    }, []);

    const visible = filter === "all" ? assignments : assignments.filter((a) => a.status === filter);

    return (
        <div>
            <h1 className="text-2xl font-bold">Bài tập</h1>
            <p className="mb-5 text-slate-500">Bài tập của các khóa học bạn đã ghi danh</p>

            <div className="mb-5 flex flex-wrap gap-2">
                {FILTERS.map((f) => (
                    <button
                        key={f.key}
                        onClick={() => setFilter(f.key)}
                        className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${filter === f.key
                            ? "bg-indigo-600 text-white"
                            : "border border-slate-300 bg-white text-slate-600 hover:bg-slate-100"
                            }`}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            <Alert type="error">{error}</Alert>

            {loading ? (
                <div className="flex justify-center py-20">
                    <Spinner />
                </div>
            ) : visible.length === 0 && !error ? (
                <p className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
                    Không có bài tập nào.
                </p>
            ) : (
                <ul className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
                    {visible.map((a) => (
                        <li key={a._id}>
                            <Link
                                to={`/student/assignments/${a._id}`}
                                className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 hover:bg-slate-50"
                            >
                                <div>
                                    <p className="font-medium text-slate-900">{a.title}</p>
                                    <p className="text-xs text-slate-500">
                                        {a.course?.title} · Hạn nộp: {formatDateTime(a.dueDate)}
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    {a.status === "graded" && (
                                        <span className="text-sm font-semibold text-slate-700">
                                            {a.mySubmission.score}/{a.maxScore}
                                        </span>
                                    )}
                                    <StatusBadge status={a.status} />
                                </div>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default AssignmentList;