import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import { useAuth } from "../../hooks/useAuth";
import { formatDateTime } from "../../utils/format";
import StatCard from "../../components/StatCard";
import EnrolledCourseCard from "../../components/EnrolledCourseCard";
import Spinner from "../../components/Spinner";
import Alert from "../../components/Alert";

const StudentDashboard = () => {
    const { user } = useAuth();
    const [enrollments, setEnrollments] = useState([]);
    const [upcoming, setUpcoming] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let ignore = false;

        Promise.all([api.get("/enrollments/my"), api.get("/assignments/my")])
            .then(([enrollRes, assignRes]) => {
                if (ignore) return;
                const now = new Date();
                setEnrollments(enrollRes.data.data);
                // Bài tập chưa nộp và còn hạn, tối đa 5 bài (API đã sắp xếp theo hạn nộp)
                setUpcoming(
                    assignRes.data.data
                        .filter((a) => !a.mySubmission && new Date(a.dueDate) > now)
                        .slice(0, 5)
                );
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

    if (loading) {
        return (
            <div className="flex justify-center py-20">
                <Spinner />
            </div>
        );
    }

    const total = enrollments.length;
    const completed = enrollments.filter((e) => e.progress === 100).length;
    const avgProgress = total
        ? Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / total)
        : 0;
    const inProgress = enrollments.filter((e) => e.progress < 100).slice(0, 3);

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold">Xin chào, {user.fullName}</h1>
                <p className="text-slate-500">Tổng quan việc học của bạn</p>
            </div>

            <Alert type="error">{error}</Alert>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard label="Khóa học đã ghi danh" value={total} />
                <StatCard label="Đang học" value={total - completed} />
                <StatCard label="Đã hoàn thành" value={completed} />
                <StatCard label="Tiến độ trung bình" value={`${avgProgress}%`} />
            </div>

            <section>
                <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-lg font-semibold">Tiếp tục học</h2>
                    <Link to="/student/courses" className="text-sm text-indigo-600 hover:underline">
                        Xem tất cả
                    </Link>
                </div>
                {inProgress.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-slate-500">
                        Bạn chưa có khóa học nào đang học.{" "}
                        <Link to="/courses" className="font-medium text-indigo-600 hover:underline">
                            Khám phá khóa học
                        </Link>
                    </p>
                ) : (
                    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                        {inProgress.map((e) => (
                            <EnrolledCourseCard key={e._id} enrollment={e} />
                        ))}
                    </div>
                )}
            </section>

            <section>
                <h2 className="mb-3 text-lg font-semibold">Bài tập sắp đến hạn</h2>
                {upcoming.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-slate-500">
                        Không có bài tập nào cần nộp.
                    </p>
                ) : (
                    <ul className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
                        {upcoming.map((a) => (
                            <li key={a._id}>
                                <Link
                                    to={`/student/assignments/${a._id}`}
                                    className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 hover:bg-slate-50"
                                >
                                    <div>
                                        <p className="font-medium text-slate-900">{a.title}</p>
                                        <p className="text-xs text-slate-500">{a.course?.title}</p>
                                    </div>
                                    <span className="text-sm text-slate-500">Hạn: {formatDateTime(a.dueDate)}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </div>
    );
};

export default StudentDashboard;