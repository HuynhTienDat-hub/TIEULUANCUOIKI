import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../api/axios";
import { useAuth } from "../hooks/useAuth";
import { assetUrl } from "../utils/assetUrl";
import Spinner from "../components/Spinner";
import Alert from "../components/Alert";

const CourseDetail = () => {
    const { id } = useParams();
    const { user, loading: authLoading } = useAuth();
    const location = useLocation();

    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [enrolling, setEnrolling] = useState(false);
    const [actionError, setActionError] = useState("");
    const [success, setSuccess] = useState("");

    // Tải lại khi đổi khóa học hoặc khi đăng nhập/đăng xuất (quyền xem thay đổi)
    useEffect(() => {
        if (authLoading) return;
        let ignore = false;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLoading(true);
        setError("");

        api
            .get(`/courses/${id}`)
            .then((res) => {
                if (!ignore) setCourse(res.data.data);
            })
            .catch((err) => {
                if (ignore) return;
                setCourse(null);
                setError(getErrorMessage(err));
            })
            .finally(() => {
                if (!ignore) setLoading(false);
            });

        return () => {
            ignore = true;
        };
    }, [id, user?.id, authLoading]);

    const handleEnroll = async () => {
        setEnrolling(true);
        setActionError("");
        setSuccess("");
        try {
            await api.post("/enrollments", { courseId: id });
            setCourse((c) => ({
                ...c,
                access: { ...c.access, isEnrolled: true },
                enrolledCount: c.enrolledCount + 1,
            }));
            setSuccess("Ghi danh thành công!");
        } catch (err) {
            setActionError(getErrorMessage(err));
        } finally {
            setEnrolling(false);
        }
    };

    /* ---------------------------------------------------------------- */
    /*  Loading                                                          */
    /* ---------------------------------------------------------------- */
    if (loading || authLoading) {
        return (
            <div className="flex justify-center py-24">
                <Spinner />
            </div>
        );
    }

    /* ---------------------------------------------------------------- */
    /*  Error / Not found                                                */
    /* ---------------------------------------------------------------- */
    if (error || !course) {
        return (
            <div className="mx-auto max-w-3xl px-4 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-2xl">
                    ⚠️
                </div>
                <h2 className="mt-4 text-lg font-semibold text-slate-900">
                    Không thể tải khóa học
                </h2>
                <div className="mt-3">
                    <Alert type="error">{error || "Không tìm thấy khóa học"}</Alert>
                </div>
                <Link
                    to="/courses"
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
                >
                    ← Quay lại danh sách khóa học
                </Link>
            </div>
        );
    }

    const { access } = course;
    const canViewLessons = access.isOwner || access.isEnrolled || user?.role === "admin";
    const closed = course.allowSelfEnroll === false;
    const full = !!course.capacity && course.enrolledCount >= course.capacity;
    const capacityPercent = course.capacity
        ? Math.min(100, Math.round((course.enrolledCount / course.capacity) * 100))
        : null;

    return (
        <div className="text-slate-900">
            {/* ============================================================ */}
            {/* HERO HEADER                                                   */}
            {/* ============================================================ */}
            <section className="relative overflow-hidden border-b border-slate-200 bg-slate-950 text-white">
                {/* ảnh nền mờ */}
                {course.thumbnail && (
                    <img
                        src={assetUrl(course.thumbnail)}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 h-full w-full object-cover opacity-25 blur-sm"
                    />
                )}
                <div className="pointer-events-none absolute inset-0">
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-slate-950/60" />
                    <div className="absolute -top-32 left-1/4 h-72 w-72 rounded-full bg-indigo-600/40 blur-3xl" />
                    <div className="absolute -bottom-32 right-1/4 h-72 w-72 rounded-full bg-fuchsia-600/30 blur-3xl" />
                </div>

                <div className="relative mx-auto max-w-6xl px-4 py-12 sm:py-16">
                    {/* breadcrumb */}
                    <nav className="text-xs text-slate-400">
                        <Link to="/" className="hover:text-indigo-300">
                            Trang chủ
                        </Link>
                        <span className="mx-2">/</span>
                        <Link to="/courses" className="hover:text-indigo-300">
                            Khóa học
                        </Link>
                        <span className="mx-2">/</span>
                        <span className="text-slate-300">{course.title}</span>
                    </nav>

                    {/* badge */}
                    <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
                        {course.category && (
                            <span className="rounded-full border border-indigo-400/30 bg-indigo-500/20 px-2.5 py-1 font-medium text-indigo-200 backdrop-blur">
                                {course.category.name}
                            </span>
                        )}
                        {course.code && (
                            <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 font-medium text-slate-200 backdrop-blur">
                                {course.code}
                            </span>
                        )}
                        {course.semester && (
                            <span className="text-slate-400">{course.semester}</span>
                        )}
                        {course.status === "draft" && (
                            <span className="rounded-full bg-amber-500/20 px-2.5 py-1 font-medium text-amber-300">
                                Bản nháp (chỉ bạn thấy)
                            </span>
                        )}
                    </div>

                    <h1 className="mt-4 max-w-3xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                        {course.title}
                    </h1>

                    <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-300">
                        <span className="flex items-center gap-2">
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-xs font-bold text-white">
                                {course.teacher?.fullName?.charAt(0)?.toUpperCase() || "?"}
                            </span>
                            Giảng viên:{" "}
                            <span className="font-medium text-white">
                                {course.teacher?.fullName}
                            </span>
                        </span>
                        <span className="flex items-center gap-1.5">
                            🎬 {course.lessons.length} bài học
                        </span>
                        <span className="flex items-center gap-1.5">
                            👥 {course.enrolledCount}
                            {course.capacity ? `/${course.capacity}` : ""} sinh viên
                        </span>
                    </div>
                </div>
            </section>

            {/* ============================================================ */}
            {/* NỘI DUNG + SIDEBAR                                            */}
            {/* ============================================================ */}
            <div className="mx-auto max-w-6xl px-4 py-10">
                <div className="grid gap-8 lg:grid-cols-3">
                    {/* ---------------- Nội dung chính ---------------- */}
                    <div className="lg:col-span-2">
                        {/* Mô tả */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h2 className="text-lg font-semibold text-slate-900">
                                Giới thiệu khóa học
                            </h2>
                            <p className="mt-3 whitespace-pre-line text-slate-700">
                                {course.description || "Chưa có mô tả cho khóa học này."}
                            </p>
                        </div>

                        {/* Nội dung khóa học */}
                        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-semibold text-slate-900">
                                    Nội dung khóa học
                                </h2>
                                <span className="text-sm text-slate-500">
                                    {course.lessons.length} bài học
                                </span>
                            </div>

                            {course.lessons.length === 0 ? (
                                <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 py-8 text-center text-sm text-slate-500">
                                    Khóa học chưa có bài học nào.
                                </p>
                            ) : (
                                <ol className="mt-4 divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200">
                                    {course.lessons.map((lesson, index) => (
                                        <li
                                            key={lesson._id}
                                            className="flex items-center justify-between gap-3 bg-white px-4 py-3 transition hover:bg-slate-50"
                                        >
                                            <span className="flex items-center gap-3 text-sm text-slate-700">
                                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-600">
                                                    {index + 1}
                                                </span>
                                                {lesson.title}
                                            </span>
                                            {canViewLessons ? (
                                                <span className="shrink-0 text-xs text-emerald-600">
                                                    ▶ Có thể học
                                                </span>
                                            ) : (
                                                <span className="shrink-0 text-xs text-slate-400">
                                                    🔒 Ghi danh để xem
                                                </span>
                                            )}
                                        </li>
                                    ))}
                                </ol>
                            )}
                        </div>
                    </div>

                    {/* ---------------- Sidebar hành động ---------------- */}
                    <aside className="h-fit lg:sticky lg:top-20">
                        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-900/5">
                            {/* Ảnh / placeholder */}
                            {course.thumbnail ? (
                                <img
                                    src={assetUrl(course.thumbnail)}
                                    alt={course.title}
                                    className="h-48 w-full object-cover"
                                />
                            ) : (
                                <div className="flex h-48 items-center justify-center bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-6xl font-bold text-white">
                                    {course.title.charAt(0).toUpperCase()}
                                </div>
                            )}

                            <div className="space-y-4 p-5">
                                {/* Sĩ số */}
                                <div>
                                    <div className="flex items-center justify-between text-sm text-slate-600">
                                        <span>Sĩ số</span>
                                        <span className="font-semibold text-slate-900">
                                            {course.enrolledCount}
                                            {course.capacity ? `/${course.capacity}` : ""} sinh viên
                                        </span>
                                    </div>
                                    {capacityPercent !== null && (
                                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                className={`h-full rounded-full ${full
                                                        ? "bg-rose-500"
                                                        : "bg-gradient-to-r from-indigo-500 to-fuchsia-500"
                                                    }`}
                                                style={{ width: `${capacityPercent}%` }}
                                            />
                                        </div>
                                    )}
                                </div>

                                {/* Alerts */}
                                {actionError && <Alert type="error">{actionError}</Alert>}
                                {success && <Alert type="success">{success}</Alert>}

                                {/* Chưa đăng nhập */}
                                {!user && (
                                    <Link
                                        to="/login"
                                        state={{ from: location }}
                                        className="block rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:from-indigo-500 hover:to-fuchsia-500"
                                    >
                                        Đăng nhập để ghi danh
                                    </Link>
                                )}

                                {/* Sinh viên */}
                                {user?.role === "student" &&
                                    (access.isEnrolled ? (
                                        <>
                                            <div className="rounded-xl bg-emerald-50 py-2.5 text-center text-sm font-medium text-emerald-700">
                                                ✓ Bạn đã ghi danh khóa học này
                                            </div>
                                            <Link
                                                to={`/student/courses/${course._id}/learn`}
                                                className="block rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:from-indigo-500 hover:to-fuchsia-500"
                                            >
                                                Vào học ngay →
                                            </Link>
                                        </>
                                    ) : closed ? (
                                        <div className="rounded-xl bg-slate-100 px-3 py-3 text-center text-sm text-slate-600">
                                            Lớp này do giảng viên thêm sinh viên. Vui lòng liên hệ
                                            giảng viên để được thêm vào lớp.
                                        </div>
                                    ) : full ? (
                                        <div className="rounded-xl bg-amber-50 py-3 text-center text-sm font-medium text-amber-700">
                                            Lớp đã đủ sĩ số
                                        </div>
                                    ) : (
                                        <button
                                            onClick={handleEnroll}
                                            disabled={enrolling}
                                            className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:from-indigo-500 hover:to-fuchsia-500 disabled:opacity-60"
                                        >
                                            {enrolling ? "Đang ghi danh..." : "Ghi danh khóa học"}
                                        </button>
                                    ))}

                                {/* Chủ khóa học */}
                                {access.isOwner && (
                                    <div className="rounded-xl bg-indigo-50 py-2.5 text-center text-sm font-medium text-indigo-700">
                                        Đây là khóa học của bạn
                                    </div>
                                )}

                                {/* Vai trò khác */}
                                {user && user.role !== "student" && !access.isOwner && (
                                    <p className="text-center text-sm text-slate-500">
                                        Chỉ sinh viên mới có thể ghi danh.
                                    </p>
                                )}

                                {/* Cam kết nhỏ */}
                                <ul className="space-y-1.5 border-t border-slate-100 pt-4 text-xs text-slate-500">
                                    <li>✓ Truy cập trọn đời sau khi ghi danh</li>
                                    <li>✓ Học mọi lúc, mọi nơi</li>
                                    <li>✓ Nhận xét trực tiếp từ giảng viên</li>
                                </ul>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
};

export default CourseDetail;