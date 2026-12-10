import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import { useAuth } from "../../hooks/useAuth";
import StatCard from "../../components/StatCard";
import Spinner from "../../components/Spinner";
import Alert from "../../components/Alert";

const TeacherDashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let ignore = false;

        Promise.all([api.get("/stats/teacher"), api.get("/courses/my")])
            .then(([statsRes, coursesRes]) => {
                if (ignore) return;
                setStats(statsRes.data.data);
                setCourses(coursesRes.data.data.slice(0, 5));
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

    /* ---------------------------------------------------------------- */
    /*  Loading skeleton                                                 */
    /* ---------------------------------------------------------------- */
    if (loading) {
        return (
            <div className="space-y-8">
                <div className="animate-pulse">
                    <div className="h-7 w-64 rounded bg-slate-200" />
                    <div className="mt-2 h-4 w-48 rounded bg-slate-200" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[0, 1, 2, 3].map((i) => (
                        <div
                            key={i}
                            className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white"
                        />
                    ))}
                </div>
                <div className="flex justify-center pt-4">
                    <Spinner />
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 text-slate-900">
            {/* ============================================================ */}
            {/* HEADER                                                        */}
            {/* ============================================================ */}
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 text-lg font-bold text-white shadow-sm">
                        {user?.fullName?.charAt(0)?.toUpperCase() || "?"}
                    </span>
                    <div>
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                            🧑‍🏫 Giảng viên
                        </span>
                        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
                            Xin chào, {user.fullName}
                        </h1>
                        <p className="text-slate-500">
                            Tổng quan hoạt động giảng dạy của bạn
                        </p>
                    </div>
                </div>

                <Link
                    to="/teacher/courses/new"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-indigo-500 hover:to-fuchsia-500"
                >
                    <span className="text-base leading-none">+</span>
                    Tạo khóa học
                </Link>
            </div>

            {error && <Alert type="error">{error}</Alert>}

            {/* ============================================================ */}
            {/* THỐNG KÊ                                                      */}
            {/* ============================================================ */}
            {stats && (
                <section>
                    <div className="mb-3 flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-base">
                            📊
                        </span>
                        <div>
                            <h2 className="text-lg font-semibold">Thống kê giảng dạy</h2>
                            <p className="text-xs text-slate-500">
                                Số liệu tổng hợp từ các khóa học của bạn
                            </p>
                        </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <StatCard
                            label="Khóa học (đã đăng / tổng)"
                            value={`${stats.publishedCourses}/${stats.totalCourses}`}
                        />
                        <StatCard label="Sinh viên" value={stats.totalStudents} />
                        <StatCard label="Bài tập" value={stats.totalAssignments} />
                        <StatCard
                            label="Bài nộp chờ chấm"
                            value={stats.pendingSubmissions}
                        />
                    </div>
                </section>
            )}

            {/* ============================================================ */}
            {/* KHÓA HỌC GẦN ĐÂY                                              */}
            {/* ============================================================ */}
            <section>
                <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-fuchsia-50 text-base">
                            📚
                        </span>
                        <div>
                            <h2 className="text-lg font-semibold">Khóa học gần đây</h2>
                            <p className="text-xs text-slate-500">
                                5 khóa học bạn đang phụ trách
                            </p>
                        </div>
                    </div>
                    <Link
                        to="/teacher/courses"
                        className="text-sm font-medium text-indigo-600 hover:underline"
                    >
                        Xem tất cả →
                    </Link>
                </div>

                {courses.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-2xl">
                            📚
                        </div>
                        <h3 className="mt-4 text-base font-semibold text-slate-900">
                            Bạn chưa có khóa học nào
                        </h3>
                        <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
                            Bắt đầu tạo khóa học đầu tiên để chia sẻ kiến thức tới sinh viên.
                        </p>
                        <Link
                            to="/teacher/courses/new"
                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
                        >
                            + Tạo khóa học
                        </Link>
                    </div>
                ) : (
                    <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        {courses.map((c) => (
                            <li key={c._id}>
                                <Link
                                    to={`/teacher/courses/${c._id}/lessons`}
                                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition hover:bg-slate-50"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        {/* icon khóa học */}
                                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-sm font-bold text-white">
                                            {c.title?.charAt(0)?.toUpperCase() || "?"}
                                        </span>
                                        <div className="min-w-0">
                                            <p className="truncate font-medium text-slate-900">
                                                {c.title}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {c.lessonCount} bài học · {c.studentCount} sinh viên
                                            </p>
                                        </div>
                                    </div>
                                    <span
                                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${c.status === "published"
                                                ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                                                : "bg-amber-50 text-amber-700 ring-amber-200"
                                            }`}
                                    >
                                        {c.status === "published" ? "Đã đăng" : "Bản nháp"}
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            {/* ============================================================ */}
            {/* QUICK ACTIONS                                                 */}
            {/* ============================================================ */}
            <section className="grid gap-3 sm:grid-cols-3">
                <Link
                    to="/teacher/courses"
                    className="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
                >
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                        <span>📚</span> Quản lý khóa học
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                        Tạo, sửa và đăng tải khóa học của bạn.
                    </p>
                </Link>
                <Link
                    to="/teacher/courses"
                    className="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
                >
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                        <span>📝</span> Quản lý bài tập
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                        Giao bài và chấm điểm bài nộp của sinh viên.
                    </p>
                </Link>
                <Link
                    to="/teacher/courses"
                    className="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
                >
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                        <span>👥</span> Xem sinh viên
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                        Theo dõi danh sách sinh viên trong lớp.
                    </p>
                </Link>
            </section>
        </div>
    );
};

export default TeacherDashboard;