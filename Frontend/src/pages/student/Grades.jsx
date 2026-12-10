import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import { formatDateTime } from "../../utils/format";
import StatCard from "../../components/StatCard";
import Spinner from "../../components/Spinner";
import Alert from "../../components/Alert";

const Grades = () => {
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let ignore = false;
        api
            .get("/submissions/my")
            .then((res) => {
                if (!ignore) setSubmissions(res.data.data);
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

    const graded = submissions.filter((s) => s.status === "graded");
    const average = graded.length
        ? (
            graded.reduce((sum, s) => sum + (s.score / s.assignment.maxScore) * 10, 0) / graded.length
        ).toFixed(1)
        : "—";

    return (
        <div>
            <h1 className="text-2xl font-bold">Điểm số</h1>
            <p className="mb-6 text-slate-500">Kết quả các bài tập bạn đã nộp</p>

            <Alert type="error">{error}</Alert>

            {loading ? (
                <div className="flex justify-center py-20">
                    <Spinner />
                </div>
            ) : (
                <>
                    <div className="mb-6 grid gap-4 sm:grid-cols-3">
                        <StatCard label="Bài đã nộp" value={submissions.length} />
                        <StatCard label="Bài đã chấm" value={graded.length} />
                        <StatCard label="Điểm trung bình (thang 10)" value={average} />
                    </div>

                    {submissions.length === 0 && !error ? (
                        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
                            Bạn chưa nộp bài tập nào.{" "}
                            <Link to="/student/assignments" className="font-medium text-indigo-600 hover:underline">
                                Xem bài tập
                            </Link>
                        </p>
                    ) : (
                        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                            <table className="w-full min-w-160 text-left text-sm">
                                <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                                    <tr>
                                        <th className="px-4 py-3 font-medium">Bài tập</th>
                                        <th className="px-4 py-3 font-medium">Khóa học</th>
                                        <th className="px-4 py-3 font-medium">Điểm</th>
                                        <th className="px-4 py-3 font-medium">Nhận xét</th>
                                        <th className="px-4 py-3 font-medium">Ngày chấm</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {submissions.map((s) => (
                                        <tr key={s._id}>
                                            <td className="px-4 py-3">
                                                <Link
                                                    to={`/student/assignments/${s.assignment._id}`}
                                                    className="font-medium text-indigo-600 hover:underline"
                                                >
                                                    {s.assignment.title}
                                                </Link>
                                            </td>
                                            <td className="px-4 py-3 text-slate-600">{s.assignment.course?.title}</td>
                                            <td className="px-4 py-3 font-semibold">
                                                {s.status === "graded" ? (
                                                    `${s.score}/${s.assignment.maxScore}`
                                                ) : (
                                                    <span className="font-normal text-slate-400">Chờ chấm</span>
                                                )}
                                            </td>
                                            <td className="max-w-xs px-4 py-3 text-slate-600">{s.feedback || "—"}</td>
                                            <td className="px-4 py-3 text-slate-500">
                                                {s.gradedAt ? formatDateTime(s.gradedAt) : "—"}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default Grades;