import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import Spinner from "../../components/Spinner";
import Alert from "../../components/Alert";

/* ------------------------------------------------------------------ */
/*  Helper                                                             */
/* ------------------------------------------------------------------ */
const statusBadge = (status) =>
    status === "published"
        ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
        : "bg-amber-50 text-amber-700 ring-amber-200";

const TeacherCourses = () => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Bộ lọc client-side (KHÔNG gọi API)
    const [keyword, setKeyword] = useState("");
    const [statusFilter, setStatusFilter] = useState("all"); // all | published | draft

    useEffect(() => {
        let ignore = false;
        api
            .get("/courses/my")
            .then((res) => {
                if (!ignore) setCourses(res.data.data);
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

    const handleDelete = async (course) => {
        const ok = window.confirm(
            `Xóa khóa học "${course.title}"?\nToàn bộ ghi danh, bài tập và bài nộp của khóa học này cũng bị xóa. Không thể hoàn tác.`
        );
        if (!ok) return;

        setError("");
        try {
            await api.delete(`/courses/${course._id}`);
            setCourses((prev) => prev.filter((c) => c._id !== course._id));
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    /* ---------------------------------------------------------------- */
    /*  Lọc client-side                                                  */
    /* ---------------------------------------------------------------- */
    const filtered = useMemo(() => {
        const kw = keyword.trim().toLowerCase();
        return courses.filter((c) => {
            const matchStatus =
                statusFilter === "all" || c.status === statusFilter;
            const matchKw =
                !kw ||
                c.title?.toLowerCase().includes(kw) ||
                c.code?.toLowerCase().includes(kw);
            return matchStatus && matchKw;
        });
    }, [courses, keyword, statusFilter]);

    const counts = useMemo(
        () => ({
            all: courses.length,
            published: courses.filter((c) => c.status === "published").length,
            draft: courses.filter((c) => c.status !== "published").length,
        }),
        [courses]
    );

    return (
        <div className="text-slate-900">
            {/* ============================================================ */}
            {/* HEADER                                                        */}
            {/* ============================================================ */}
            <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                <div>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                        🧑‍🏫 Giảng viên
                    </span>
                    <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
                        Khóa học của tôi
                    </h1>
                    <p className="text-slate-500">
                        Quản lý {counts.all} khóa học bạn đang giảng dạy
                    </p>
                </div>
                <Link
                    to="/teacher/courses/new"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-indigo-500 hover:to-fuchsia-500"
                >
                    <span className="text-base leading-none">+</span>
                    Tạo khóa học
                </Link>
            </div>

            {error && (
                <div className="mb-4">
                    <Alert type="error">{error}</Alert>
                </div>
            )}

            {/* ============================================================ */}
            {/* TOOLBAR                                                       */}
            {/* ============================================================ */}
            {!loading && courses.length > 0 && (
                <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
                    {/* tab trạng thái */}
                    <div className="flex flex-wrap gap-1.5">
                        {[
                            { key: "all", label: "Tất cả", count: counts.all },
                            {
                                key: "published",
                                label: "Đã đăng",
                                count: counts.published,
                            },
                            { key: "draft", label: "Bản nháp", count: counts.draft },
                        ].map((t) => (
                            <button
                                key={t.key}
                                type="button"
                                onClick={() => setStatusFilter(t.key)}
                                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${statusFilter === t.key
                                        ? "bg-indigo-600 text-white"
                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                    }`}
                            >
                                {t.label}
                                <span
                                    className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] ${statusFilter === t.key
                                            ? "bg-white/20 text-white"
                                            : "bg-white text-slate-500"
                                        }`}
                                >
                                    {t.count}
                                </span>
                            </button>
                        ))}
                    </div>

                    {/* ô tìm kiếm client-side */}
                    <div className="relative sm:w-72">
                        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
                            <svg
                                className="h-4 w-4"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                                aria-hidden="true"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z"
                                    clipRule="evenodd"
                                />
                            </svg>
                        </span>
                        <input
                            type="search"
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                            placeholder="Tìm theo tên hoặc mã khóa học..."
                            className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/30"
                        />
                    </div>
                </div>
            )}

            {/* ============================================================ */}
            {/* DANH SÁCH                                                     */}
            {/* ============================================================ */}
            {loading ? (
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                    <div className="divide-y divide-slate-100">
                        {[0, 1, 2, 3, 4].map((i) => (
                            <div
                                key={i}
                                className="flex animate-pulse items-center gap-4 p-4"
                            >
                                <div className="h-10 w-10 rounded-xl bg-slate-200" />
                                <div className="flex-1">
                                    <div className="h-4 w-1/3 rounded bg-slate-200" />
                                    <div className="mt-2 h-3 w-1/4 rounded bg-slate-200" />
                                </div>
                                <div className="h-6 w-20 rounded-full bg-slate-200" />
                                <div className="h-6 w-24 rounded bg-slate-200" />
                            </div>
                        ))}
                    </div>
                    <div className="flex justify-center py-4">
                        <Spinner />
                    </div>
                </div>
            ) : courses.length === 0 && !error ? (
                /* Empty toàn bộ */
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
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
            ) : filtered.length === 0 ? (
                /* Empty sau khi lọc */
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-2xl">
                        🔍
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-slate-900">
                        Không có khóa học phù hợp
                    </h3>
                    <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
                        Thử đổi từ khoá hoặc chọn trạng thái khác.
                    </p>
                    <button
                        type="button"
                        onClick={() => {
                            setKeyword("");
                            setStatusFilter("all");
                        }}
                        className="mt-5 inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
                    >
                        Xoá bộ lọc
                    </button>
                </div>
            ) : (
                <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <table className="w-full min-w-176 text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                            <tr>
                                <th className="px-4 py-3 font-semibold">Khóa học</th>
                                <th className="px-4 py-3 font-semibold">Trạng thái</th>
                                <th className="px-4 py-3 font-semibold">Bài học</th>
                                <th className="px-4 py-3 font-semibold">Sinh viên</th>
                                <th className="px-4 py-3 font-semibold">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.map((c) => (
                                <tr
                                    key={c._id}
                                    className="transition hover:bg-slate-50/70"
                                >
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-sm font-bold text-white">
                                                {c.title?.charAt(0)?.toUpperCase() || "?"}
                                            </span>
                                            <div className="min-w-0">
                                                <p className="truncate font-medium text-slate-900">
                                                    {c.title}
                                                </p>
                                                <p className="truncate text-xs text-slate-500">
                                                    {c.code ? `${c.code} · ` : ""}
                                                    {c.semester ? `${c.semester} · ` : ""}
                                                    {c.category?.name}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${statusBadge(
                                                c.status
                                            )}`}
                                        >
                                            {c.status === "published"
                                                ? "Đã đăng"
                                                : "Bản nháp"}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-slate-700">
                                        {c.lessonCount}
                                    </td>
                                    <td className="px-4 py-3 text-slate-700">
                                        {c.studentCount}
                                        {c.capacity ? `/${c.capacity}` : ""}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <Link
                                                to={`/teacher/courses/${c._id}/lessons`}
                                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
                                            >
                                                Bài học
                                            </Link>
                                            <Link
                                                to={`/teacher/courses/${c._id}/students`}
                                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
                                            >
                                                Sinh viên
                                            </Link>
                                            <Link
                                                to={`/teacher/courses/${c._id}/assignments`}
                                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
                                            >
                                                Bài tập
                                            </Link>
                                            <Link
                                                to={`/teacher/courses/${c._id}/edit`}
                                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
                                            >
                                                Sửa
                                            </Link>
                                            <Link
                                                to={`/courses/${c._id}`}
                                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:text-slate-900"
                                            >
                                                Xem
                                            </Link>
                                            <button
                                                onClick={() => handleDelete(c)}
                                                className="rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
                                            >
                                                Xóa
                                            </button>
                                        </div>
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

export default TeacherCourses;