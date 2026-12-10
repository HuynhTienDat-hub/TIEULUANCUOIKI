import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import { useDebounce } from "../../hooks/useDebounce";
import Pagination from "../../components/Pagination";
import Spinner from "../../components/Spinner";
import Alert from "../../components/Alert";

const AdminCourses = () => {
    const [categories, setCategories] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [status, setStatus] = useState("");
    const [page, setPage] = useState(1);
    const debouncedSearch = useDebounce(search.trim());

    const [courses, setCourses] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        api
            .get("/categories")
            .then((res) => setCategories(res.data.data))
            .catch(() => { });
    }, []);

    useEffect(() => {
        let ignore = false;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLoading(true);

        api
            .get("/courses", {
                params: {
                    search: debouncedSearch || undefined,
                    category: category || undefined,
                    status: status || undefined,
                    page,
                    limit: 10,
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
    }, [debouncedSearch, category, status, page, reloadKey]);

    const toggleStatus = async (course) => {
        const next = course.status === "published" ? "draft" : "published";
        const action = next === "published" ? "Đăng công khai" : "Ẩn (chuyển về bản nháp)";
        if (!window.confirm(`${action} khóa học "${course.title}"?`)) return;

        setError("");
        try {
            const { data } = await api.put(`/courses/${course._id}`, { status: next });
            setCourses((prev) =>
                prev.map((c) => (c._id === course._id ? { ...c, status: data.data.status } : c))
            );
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    const deleteCourse = async (course) => {
        const ok = window.confirm(
            `Xóa khóa học "${course.title}"?\nToàn bộ ghi danh, bài tập và bài nộp của khóa học này cũng bị xóa. Không thể hoàn tác.`
        );
        if (!ok) return;

        setError("");
        try {
            await api.delete(`/courses/${course._id}`);
            setReloadKey((k) => k + 1);
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    const selectClass =
        "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500";

    return (
        <div>
            <h1 className="text-2xl font-bold">Quản lý khóa học</h1>
            <p className="mb-6 text-slate-500">Tất cả khóa học trên hệ thống</p>

            <div className="flex flex-col gap-3 lg:flex-row">
                <input
                    type="search"
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        setPage(1);
                    }}
                    placeholder="Tìm theo tên hoặc mô tả..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <select
                    value={category}
                    onChange={(e) => {
                        setCategory(e.target.value);
                        setPage(1);
                    }}
                    className={`${selectClass} lg:w-48`}
                >
                    <option value="">Tất cả danh mục</option>
                    {categories.map((c) => (
                        <option key={c._id} value={c._id}>
                            {c.name}
                        </option>
                    ))}
                </select>
                <select
                    value={status}
                    onChange={(e) => {
                        setStatus(e.target.value);
                        setPage(1);
                    }}
                    className={`${selectClass} lg:w-44`}
                >
                    <option value="">Mọi trạng thái</option>
                    <option value="published">Đã đăng</option>
                    <option value="draft">Bản nháp</option>
                </select>
            </div>

            <div className="mt-4">
                <Alert type="error">{error}</Alert>
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <Spinner />
                </div>
            ) : courses.length === 0 ? (
                <p className="py-16 text-center text-slate-500">Không tìm thấy khóa học nào.</p>
            ) : (
                <>
                    <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
                        <table className="w-full min-w-208 text-left text-sm">
                            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Khóa học</th>
                                    <th className="px-4 py-3 font-medium">Giảng viên</th>
                                    <th className="px-4 py-3 font-medium">Trạng thái</th>
                                    <th className="px-4 py-3 font-medium">Bài học</th>
                                    <th className="px-4 py-3 font-medium">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {courses.map((c) => (
                                    <tr key={c._id}>
                                        <td className="px-4 py-3">
                                            <p className="font-medium text-slate-900">{c.title}</p>
                                            <p className="text-xs text-slate-500">{c.category?.name}</p>
                                        </td>
                                        <td className="px-4 py-3 text-slate-600">{c.teacher?.fullName}</td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-xs font-medium ${c.status === "published"
                                                    ? "bg-green-50 text-green-700"
                                                    : "bg-amber-50 text-amber-700"
                                                    }`}
                                            >
                                                {c.status === "published" ? "Đã đăng" : "Bản nháp"}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">{c.lessonCount}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex flex-wrap gap-3">
                                                <Link
                                                    to={`/courses/${c._id}`}
                                                    className="font-medium text-slate-600 hover:underline"
                                                >
                                                    Xem
                                                </Link>
                                                <button
                                                    onClick={() => toggleStatus(c)}
                                                    className="font-medium text-indigo-600 hover:underline"
                                                >
                                                    {c.status === "published" ? "Ẩn" : "Đăng"}
                                                </button>
                                                <button
                                                    onClick={() => deleteCourse(c)}
                                                    className="font-medium text-red-600 hover:underline"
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

                    <Pagination page={pagination?.page} totalPages={pagination?.totalPages} onChange={setPage} />
                </>
            )}
        </div>
    );
};

export default AdminCourses;