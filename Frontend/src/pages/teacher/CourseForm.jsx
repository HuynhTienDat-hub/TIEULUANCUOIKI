import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import { assetUrl } from "../../utils/assetUrl";
import FormInput from "../../components/FormInput";
import Spinner from "../../components/Spinner";
import Alert from "../../components/Alert";

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const CourseForm = () => {
    const { id } = useParams();
    const isEdit = Boolean(id);
    const navigate = useNavigate();
    const location = useLocation();
    const warning = location.state?.warning;

    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState({
        title: "",
        description: "",
        category: "",
        status: "draft",
        code: "",
        semester: "",
        capacity: "",
        allowSelfEnroll: true,
    });
    const [currentThumbnail, setCurrentThumbnail] = useState("");
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [forbidden, setForbidden] = useState(false);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        let ignore = false;

        Promise.all([
            api.get("/categories"),
            isEdit ? api.get(`/courses/${id}`) : Promise.resolve(null),
        ])
            .then(([categoriesRes, courseRes]) => {
                if (ignore) return;
                setCategories(categoriesRes.data.data);

                if (courseRes) {
                    const c = courseRes.data.data;
                    if (!c.access.isOwner) {
                        setForbidden(true);
                        return;
                    }
                    setForm({
                        title: c.title,
                        description: c.description,
                        category: c.category?._id || "",
                        status: c.status,
                        code: c.code || "",
                        semester: c.semester || "",
                        capacity: c.capacity ?? "",
                        allowSelfEnroll: c.allowSelfEnroll !== false,
                    });
                    setCurrentThumbnail(c.thumbnail);
                }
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
    }, [id, isEdit]);

    // Preview ảnh mới — chỉ để hiển thị, KHÔNG gửi kèm gì thêm
    const previewUrl = useMemo(() => {
        if (!file) return "";
        return URL.createObjectURL(file);
    }, [file]);

    // Giải phóng object URL khi đổi/thoát
    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    const handleChange = (e) =>
        setForm({ ...form, [e.target.name]: e.target.value });

    const handleFileChange = (e) => {
        const selected = e.target.files[0] || null;
        if (selected && !IMAGE_TYPES.includes(selected.type)) {
            setError("Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP");
            e.target.value = "";
            setFile(null);
            return;
        }
        if (selected && selected.size > MAX_IMAGE_SIZE) {
            setError("Ảnh vượt quá 2 MB");
            e.target.value = "";
            setFile(null);
            return;
        }
        setError("");
        setFile(selected);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSubmitting(true);

        try {
            const payload = {
                title: form.title.trim(),
                description: form.description.trim(),
                category: form.category,
                status: form.status,
                semester: form.semester.trim(),
                capacity: form.capacity === "" ? null : Number(form.capacity),
                allowSelfEnroll: form.allowSelfEnroll,
                // Khóa học cũ chưa có mã: bỏ trống thì không gửi
                ...(form.code.trim() ? { code: form.code.trim() } : {}),
            };

            // Bước 1: lưu thông tin khóa học
            let courseId = id;
            try {
                if (isEdit) {
                    await api.put(`/courses/${id}`, payload);
                } else {
                    const { data } = await api.post("/courses", payload);
                    courseId = data.data._id;
                }
            } catch (err) {
                setError(getErrorMessage(err));
                return;
            }

            // Bước 2: upload ảnh (nếu có chọn)
            if (file) {
                try {
                    const formData = new FormData();
                    formData.append("thumbnail", file);
                    await api.post(`/courses/${courseId}/thumbnail`, formData);
                } catch (err) {
                    navigate(`/teacher/courses/${courseId}/edit`, {
                        state: {
                            warning: `Đã lưu khóa học nhưng tải ảnh thất bại: ${getErrorMessage(
                                err
                            )}`,
                        },
                    });
                    return;
                }
            }

            navigate(
                isEdit ? "/teacher/courses" : `/teacher/courses/${courseId}/lessons`
            );
        } finally {
            setSubmitting(false);
        }
    };

    /* ---------------------------------------------------------------- */
    /*  Loading skeleton                                                 */
    /* ---------------------------------------------------------------- */
    if (loading) {
        return (
            <div className="max-w-3xl">
                <div className="animate-pulse space-y-3">
                    <div className="h-7 w-64 rounded bg-slate-200" />
                    <div className="h-4 w-80 rounded bg-slate-200" />
                </div>
                <div className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
                    {[0, 1, 2, 3, 4].map((i) => (
                        <div key={i} className="animate-pulse">
                            <div className="h-3.5 w-24 rounded bg-slate-200" />
                            <div className="mt-2 h-10 rounded-lg bg-slate-200" />
                        </div>
                    ))}
                </div>
                <div className="flex justify-center pt-4">
                    <Spinner />
                </div>
            </div>
        );
    }

    /* ---------------------------------------------------------------- */
    /*  Forbidden                                                        */
    /* ---------------------------------------------------------------- */
    if (forbidden) {
        return (
            <div className="mx-auto max-w-xl py-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-2xl">
                    🚫
                </div>
                <h2 className="mt-4 text-lg font-semibold text-slate-900">
                    Không có quyền truy cập
                </h2>
                <div className="mt-3">
                    <Alert type="error">Bạn không có quyền sửa khóa học này.</Alert>
                </div>
                <Link
                    to="/teacher/courses"
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
                >
                    ← Về danh sách khóa học
                </Link>
            </div>
        );
    }

    const displayThumb = previewUrl || (currentThumbnail ? assetUrl(currentThumbnail) : "");

    return (
        <div className="mx-auto max-w-3xl text-slate-900">
            {/* ============================================================ */}
            {/* HEADER                                                        */}
            {/* ============================================================ */}
            <nav className="text-xs text-slate-500">
                <Link to="/teacher" className="hover:text-indigo-600">
                    Bảng điều khiển
                </Link>
                <span className="mx-2">/</span>
                <Link to="/teacher/courses" className="hover:text-indigo-600">
                    Khóa học
                </Link>
                <span className="mx-2">/</span>
                <span className="text-slate-700">
                    {isEdit ? "Chỉnh sửa" : "Tạo mới"}
                </span>
            </nav>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                        {isEdit ? "✏️ Chỉnh sửa" : "✨ Tạo mới"}
                    </span>
                    <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
                        {isEdit ? "Sửa khóa học" : "Tạo khóa học mới"}
                    </h1>
                    <p className="mt-1 text-slate-500">
                        {isEdit
                            ? "Cập nhật thông tin khóa học của bạn."
                            : "Sau khi tạo, bạn sẽ thêm bài học cho khóa học."}
                    </p>
                </div>
                <Link
                    to="/teacher/courses"
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
                >
                    ← Quay lại
                </Link>
            </div>

            {/* Cảnh báo từ lần upload ảnh thất bại (giữ nguyên location.state.warning) */}
            {warning && (
                <div className="mt-5">
                    <Alert type="error">{warning}</Alert>
                </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-6">
                {/* ============================================================ */}
                {/* SECTION: THÔNG TIN CƠ BẢN                                     */}
                {/* ============================================================ */}
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="mb-4 flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-base">
                            📘
                        </span>
                        <div>
                            <h2 className="text-base font-semibold">Thông tin cơ bản</h2>
                            <p className="text-xs text-slate-500">
                                Tên, mô tả và danh mục của khóa học
                            </p>
                        </div>
                    </div>

                    <div className="space-y-5">
                        <FormInput
                            label="Tên khóa học"
                            id="title"
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            required
                            maxLength={200}
                            placeholder="Ví dụ: Lập trình Web với ReactJS"
                        />

                        <div>
                            <label
                                htmlFor="description"
                                className="mb-1 block text-sm font-medium text-slate-700"
                            >
                                Mô tả
                            </label>
                            <textarea
                                id="description"
                                name="description"
                                rows={5}
                                value={form.description}
                                onChange={handleChange}
                                required
                                placeholder="Mô tả ngắn gọn nội dung, mục tiêu và đối tượng của khóa học..."
                                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30"
                            />
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="category"
                                    className="mb-1 block text-sm font-medium text-slate-700"
                                >
                                    Danh mục
                                </label>
                                <select
                                    id="category"
                                    name="category"
                                    value={form.category}
                                    onChange={handleChange}
                                    required
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30"
                                >
                                    <option value="">-- Chọn danh mục --</option>
                                    {categories.map((c) => (
                                        <option key={c._id} value={c._id}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label
                                    htmlFor="status"
                                    className="mb-1 block text-sm font-medium text-slate-700"
                                >
                                    Trạng thái
                                </label>
                                <select
                                    id="status"
                                    name="status"
                                    value={form.status}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30"
                                >
                                    <option value="draft">Bản nháp (chỉ bạn thấy)</option>
                                    <option value="published">Đã đăng (công khai)</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ============================================================ */}
                {/* SECTION: CẤU HÌNH LỚP                                         */}
                {/* ============================================================ */}
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="mb-4 flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-base">
                            ⚙️
                        </span>
                        <div>
                            <h2 className="text-base font-semibold">Cấu hình lớp</h2>
                            <p className="text-xs text-slate-500">
                                Mã khóa học, học kỳ và giới hạn sĩ số
                            </p>
                        </div>
                    </div>

                    <div className="space-y-5">
                        <div className="grid gap-5 sm:grid-cols-3">
                            <FormInput
                                label={isEdit ? "Mã khóa học" : "Mã khóa học (ví dụ WEB101)"}
                                id="code"
                                name="code"
                                value={form.code}
                                onChange={handleChange}
                                required={!isEdit}
                                maxLength={20}
                            />
                            <div>
                                <label
                                    htmlFor="semester"
                                    className="mb-1 block text-sm font-medium text-slate-700"
                                >
                                    Học kỳ
                                </label>
                                <input
                                    id="semester"
                                    name="semester"
                                    list="semester-options"
                                    value={form.semester}
                                    onChange={handleChange}
                                    maxLength={30}
                                    placeholder="HK1 2026-2027"
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30"
                                />
                                <datalist id="semester-options">
                                    <option value="HK1 2026-2027" />
                                    <option value="HK2 2026-2027" />
                                    <option value="HK Hè 2026-2027" />
                                </datalist>
                            </div>
                            <FormInput
                                label="Sĩ số tối đa (trống = không giới hạn)"
                                id="capacity"
                                name="capacity"
                                type="number"
                                min="1"
                                max="1000"
                                value={form.capacity}
                                onChange={handleChange}
                            />
                        </div>

                        <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
                            <input
                                type="checkbox"
                                checked={form.allowSelfEnroll}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        allowSelfEnroll: e.target.checked,
                                    })
                                }
                                className="mt-0.5 h-4 w-4 rounded border-slate-300"
                            />
                            <span>
                                <span className="font-medium text-slate-900">
                                    Cho phép sinh viên tự ghi danh
                                </span>
                                <span className="mt-0.5 block text-xs text-slate-500">
                                    Bỏ chọn nếu chỉ giảng viên thêm sinh viên vào lớp.
                                </span>
                            </span>
                        </label>
                    </div>
                </section>

                {/* ============================================================ */}
                {/* SECTION: ẢNH ĐẠI DIỆN                                         */}
                {/* ============================================================ */}
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="mb-4 flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-fuchsia-50 text-base">
                            🖼️
                        </span>
                        <div>
                            <h2 className="text-base font-semibold">Ảnh đại diện</h2>
                            <p className="text-xs text-slate-500">
                                JPG, PNG hoặc WEBP, tối đa 2 MB
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                        {/* preview */}
                        <div className="h-32 w-full shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 sm:w-48">
                            {displayThumb ? (
                                <img
                                    src={displayThumb}
                                    alt="Ảnh đại diện khóa học"
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <div className="flex h-full items-center justify-center text-3xl text-slate-300">
                                    🖼️
                                </div>
                            )}
                        </div>

                        <div className="flex-1">
                            <label
                                htmlFor="thumbnail"
                                className="mb-1 block text-sm font-medium text-slate-700"
                            >
                                Chọn ảnh
                            </label>
                            <input
                                id="thumbnail"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleFileChange}
                                className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
                            />
                            <p className="mt-1 text-xs text-slate-500">
                                {file
                                    ? `Đã chọn: ${file.name}`
                                    : currentThumbnail
                                        ? "Chọn ảnh mới sẽ thay thế ảnh hiện tại."
                                        : "Chưa có ảnh đại diện."}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Lỗi validate / submit (giữ nguyên state error) */}
                {error && <Alert type="error">{error}</Alert>}

                {/* ============================================================ */}
                {/* ACTIONS                                                       */}
                {/* ============================================================ */}
                <div className="sticky bottom-0 -mx-1 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white/90 p-3 shadow-sm backdrop-blur">
                    <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-indigo-500 hover:to-fuchsia-500 disabled:opacity-60"
                    >
                        {submitting && (
                            <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                        )}
                        {submitting
                            ? "Đang lưu..."
                            : isEdit
                                ? "Lưu thay đổi"
                                : "Tạo khóa học"}
                    </button>
                    <Link
                        to="/teacher/courses"
                        className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                    >
                        Hủy
                    </Link>
                </div>
            </form>
        </div>
    );
};

export default CourseForm;