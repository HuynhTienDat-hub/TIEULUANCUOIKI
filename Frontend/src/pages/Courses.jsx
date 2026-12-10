import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/axios";
import CourseCard from "../components/CourseCard";
import Pagination from "../components/Pagination";
import Alert from "../components/Alert";

const Courses = () => {
    const [categories, setCategories] = useState([]);
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [category, setCategory] = useState("");
    const [page, setPage] = useState(1);

    const [courses, setCourses] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Lấy danh mục một lần
    useEffect(() => {
        api
            .get("/categories")
            .then((res) => setCategories(res.data.data))
            .catch(() => { });
    }, []);

    // Chờ người dùng gõ xong 400ms mới tìm, tránh gọi API mỗi phím
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search.trim());
            setPage(1);
        }, 400);
        return () => clearTimeout(timer);
    }, [search]);

    // Lấy danh sách khóa học khi bộ lọc hoặc trang thay đổi
    useEffect(() => {
        let ignore = false;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLoading(true);
        setError("");

        api
            .get("/courses", {
                params: {
                    search: debouncedSearch || undefined,
                    category: category || undefined,
                    page,
                    limit: 9,
                },
            })
            .then((res) => {
                if (ignore) return;
                setCourses(res.data.data);
                setPagination(res.data.pagination);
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
    }, [debouncedSearch, category, page]);

    const handleCategoryChange = (e) => {
        setCategory(e.target.value);
        setPage(1);
    };

    const handlePageChange = (newPage) => {
        setPage(newPage);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const clearFilters = () => {
        setSearch("");
        setDebouncedSearch("");
        setCategory("");
        setPage(1);
    };

    const hasFilter = Boolean(debouncedSearch || category);

    // FIX: fallback totalItems -> total -> courses.length
    const totalCount =
        pagination?.totalItems ?? pagination?.total ?? courses.length;

    return (
        <div className="text-slate-900">
            {/* ============================================================ */}
            {/* HERO NHỎ                                                      */}
            {/* ============================================================ */}
            <section className="relative overflow-hidden border-b border-slate-200 bg-slate-950 text-white">
                <div className="pointer-events-none absolute inset-0">
                    <div className="absolute -top-32 left-1/4 h-72 w-72 rounded-full bg-indigo-600/40 blur-3xl" />
                    <div className="absolute -bottom-32 right-1/4 h-72 w-72 rounded-full bg-fuchsia-600/30 blur-3xl" />
                </div>
                <div className="relative mx-auto max-w-6xl px-4 py-14 sm:py-16">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-indigo-200 backdrop-blur">
                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        Khám phá tri thức
                    </span>
                    <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                        Khóa học
                    </h1>
                    <p className="mt-2 max-w-2xl text-slate-300">
                        Tìm khóa học phù hợp với bạn — lọc theo danh mục, tìm theo tên hoặc mô tả
                        chỉ trong vài giây.
                    </p>
                </div>
            </section>

            {/* ============================================================ */}
            {/* BỘ LỌC                                                       */}
            {/* ============================================================ */}
            <div className="mx-auto max-w-6xl px-4">
                <div className="relative z-10 -mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-lg shadow-slate-900/5 sm:p-5">
                    <div className="flex flex-col gap-3 sm:flex-row">
                        {/* Ô tìm kiếm — FIX: type="text" để tránh nút ✕ mặc định */}
                        <div className="relative flex-1">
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
                                type="text"
                                role="searchbox"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Tìm theo tên hoặc mô tả khóa học..."
                                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-9 pr-9 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/30"
                            />
                            {search && (
                                <button
                                    type="button"
                                    onClick={() => setSearch("")}
                                    aria-label="Xoá tìm kiếm"
                                    className="absolute inset-y-0 right-2 my-auto flex h-6 w-6 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                                >
                                    ✕
                                </button>
                            )}
                        </div>

                        {/* Select danh mục */}
                        <div className="relative sm:w-56">
                            <select
                                value={category}
                                onChange={handleCategoryChange}
                                className="w-full appearance-none rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 pr-9 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/30"
                            >
                                <option value="">Tất cả danh mục</option>
                                {categories.map((c) => (
                                    <option key={c._id} value={c._id}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-400">
                                ▾
                            </span>
                        </div>
                    </div>

                    {/* Chip danh mục nhanh (chỉ hiện khi có danh mục) */}
                    {categories.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setCategory("");
                                    setPage(1);
                                }}
                                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${category === ""
                                    ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                                    : "border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:text-indigo-600"
                                    }`}
                            >
                                Tất cả
                            </button>
                            {categories.map((c) => (
                                <button
                                    key={c._id}
                                    type="button"
                                    onClick={() => {
                                        setCategory(c._id);
                                        setPage(1);
                                    }}
                                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${category === c._id
                                        ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                                        : "border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:text-indigo-600"
                                        }`}
                                >
                                    {c.name}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Dòng trạng thái lọc */}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                        <span>
                            {loading
                                ? "Đang tải khóa học..."
                                : pagination
                                    ? `Tìm thấy ${totalCount} khóa học${hasFilter ? " phù hợp bộ lọc" : ""
                                    }`
                                    : "—"}
                        </span>
                        {hasFilter && (
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="font-medium text-indigo-600 hover:underline"
                            >
                                Xoá bộ lọc
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* ============================================================ */}
            {/* KẾT QUẢ                                                      */}
            {/* ============================================================ */}
            <div className="mx-auto max-w-6xl px-4 py-10">
                {error && (
                    <div className="mb-6">
                        <Alert type="error">{error}</Alert>
                    </div>
                )}

                {loading ? (
                    /* FIX: chỉ dùng skeleton, bỏ spinner thừa */
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <div
                                key={i}
                                className="animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
                            >
                                <div className="h-40 rounded-xl bg-slate-200" />
                                <div className="mt-4 h-4 w-3/4 rounded bg-slate-200" />
                                <div className="mt-2 h-3 w-1/2 rounded bg-slate-200" />
                                <div className="mt-4 flex gap-2">
                                    <div className="h-8 flex-1 rounded-lg bg-slate-200" />
                                    <div className="h-8 w-16 rounded-lg bg-slate-200" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : courses.length === 0 && !error ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-20 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-2xl">
                            🔍
                        </div>
                        <h3 className="mt-4 text-lg font-semibold text-slate-900">
                            Không tìm thấy khóa học phù hợp
                        </h3>
                        <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
                            Thử thay đổi từ khoá hoặc bỏ bộ lọc để xem toàn bộ khóa học.
                        </p>
                        {hasFilter && (
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
                            >
                                Xoá bộ lọc
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {courses.map((course) => (
                                <CourseCard key={course._id} course={course} />
                            ))}
                        </div>

                        <Pagination
                            page={pagination?.page}
                            totalPages={pagination?.totalPages}
                            onChange={handlePageChange}
                        />
                    </>
                )}
            </div>
        </div>
    );
};

export default Courses;