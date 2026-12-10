import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import { formatDateTime } from "../../utils/format";
import { roleLabel } from "../../components/Navbar";
import StatCard from "../../components/StatCard";
import Spinner from "../../components/Spinner";
import Alert from "../../components/Alert";

/* ------------------------------------------------------------------ */
/*  Màu badge theo vai trò                                             */
/* ------------------------------------------------------------------ */
const roleBadge = {
    admin: "bg-amber-50 text-amber-700 ring-amber-200",
    teacher: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    student: "bg-indigo-50 text-indigo-700 ring-indigo-200",
};

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let ignore = false;
        api
            .get("/stats/admin")
            .then((res) => {
                if (!ignore) setStats(res.data.data);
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
                    <div className="h-7 w-56 rounded bg-slate-200" />
                    <div className="mt-2 h-4 w-40 rounded bg-slate-200" />
                </div>
                {[0, 1].map((g) => (
                    <section key={g}>
                        <div className="mb-3 h-5 w-32 rounded bg-slate-200" />
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {[0, 1, 2, 3].map((i) => (
                                <div
                                    key={i}
                                    className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white"
                                />
                            ))}
                        </div>
                    </section>
                ))}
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
                <div>
                    <div className="flex items-center gap-2">
                        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">
                            🛡️ Admin
                        </span>
                    </div>
                    <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
                        Tổng quan hệ thống
                    </h1>
                    <p className="mt-1 text-slate-500">
                        Số liệu toàn bộ ClassHub — cập nhật theo thời gian thực.
                    </p>
                </div>

                <div className="flex gap-2">
                    <Link
                        to="/admin/users"
                        className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
                    >
                        Quản lý người dùng
                    </Link>
                    <Link
                        to="/admin/courses"
                        className="rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:from-indigo-500 hover:to-fuchsia-500"
                    >
                        Kiểm duyệt khóa học
                    </Link>
                </div>
            </div>

            {error && <Alert type="error">{error}</Alert>}

            {stats && (
                <>
                    {/* ==================================================== */}
                    {/* NGƯỜI DÙNG                                            */}
                    {/* ==================================================== */}
                    <section>
                        <div className="mb-3 flex items-center gap-2">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-base">
                                👥
                            </span>
                            <div>
                                <h2 className="text-lg font-semibold">Người dùng</h2>
                                <p className="text-xs text-slate-500">
                                    Tổng quan tài khoản trong hệ thống
                                </p>
                            </div>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <StatCard label="Tổng người dùng" value={stats.totalUsers} />
                            <StatCard label="Sinh viên" value={stats.students} />
                            <StatCard label="Giảng viên" value={stats.teachers} />
                            <StatCard label="Tài khoản bị khóa" value={stats.lockedUsers} />
                        </div>
                    </section>

                    {/* ==================================================== */}
                    {/* HỌC TẬP                                              */}
                    {/* ==================================================== */}
                    <section>
                        <div className="mb-3 flex items-center gap-2">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-base">
                                📚
                            </span>
                            <div>
                                <h2 className="text-lg font-semibold">Học tập</h2>
                                <p className="text-xs text-slate-500">
                                    Khóa học, ghi danh và bài tập
                                </p>
                            </div>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <StatCard
                                label="Khóa học (đã đăng / tổng)"
                                value={`${stats.publishedCourses}/${stats.totalCourses}`}
                            />
                            <StatCard label="Lượt ghi danh" value={stats.totalEnrollments} />
                            <StatCard label="Bài tập" value={stats.totalAssignments} />
                            <StatCard label="Bài nộp" value={stats.totalSubmissions} />
                        </div>
                    </section>

                    {/* ==================================================== */}
                    {/* NGƯỜI DÙNG MỚI                                        */}
                    {/* ==================================================== */}
                    <section>
                        <div className="mb-3 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-fuchsia-50 text-base">
                                    🆕
                                </span>
                                <div>
                                    <h2 className="text-lg font-semibold">Người dùng mới</h2>
                                    <p className="text-xs text-slate-500">
                                        Tài khoản đăng ký gần đây nhất
                                    </p>
                                </div>
                            </div>
                            <Link
                                to="/admin/users"
                                className="text-sm font-medium text-indigo-600 hover:underline"
                            >
                                Quản lý người dùng →
                            </Link>
                        </div>

                        {stats.recentUsers?.length ? (
                            <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                                {stats.recentUsers.map((u) => (
                                    <li
                                        key={u._id}
                                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition hover:bg-slate-50"
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            {/* avatar chữ cái */}
                                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-sm font-bold text-white">
                                                {u.fullName?.charAt(0)?.toUpperCase() || "?"}
                                            </span>
                                            <div className="min-w-0">
                                                <p className="truncate font-medium text-slate-900">
                                                    {u.fullName}
                                                </p>
                                                <p className="truncate text-xs text-slate-500">
                                                    {u.email}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 text-right">
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${roleBadge[u.role] ||
                                                    "bg-slate-50 text-slate-600 ring-slate-200"
                                                    }`}
                                            >
                                                {roleLabel[u.role]}
                                            </span>
                                            <span className="text-xs text-slate-400">
                                                {formatDateTime(u.createdAt)}
                                            </span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center">
                                <p className="text-sm text-slate-500">
                                    Chưa có người dùng mới nào.
                                </p>
                            </div>
                        )}
                    </section>
                </>
            )}
        </div>
    );
};

export default AdminDashboard;