import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import { assetUrl } from "../../utils/assetUrl";
import LessonForm from "../../components/LessonForm";
import CourseManageTabs from "../../components/CourseManageTabs";
import Spinner from "../../components/Spinner";
import Alert from "../../components/Alert";

const MAX_PDF_SIZE = 10 * 1024 * 1024;

const sortLessons = (list) => [...list].sort((a, b) => a.order - b.order);

const LessonManagement = () => {
    const { id } = useParams();
    const [course, setCourse] = useState(null);
    const [lessons, setLessons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [forbidden, setForbidden] = useState(false);
    const [error, setError] = useState("");
    const [showAdd, setShowAdd] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [uploadingId, setUploadingId] = useState(null);

    useEffect(() => {
        let ignore = false;
        api
            .get(`/courses/${id}`)
            .then((res) => {
                if (ignore) return;
                const c = res.data.data;
                if (!c.access.isOwner) {
                    setForbidden(true);
                    return;
                }
                setCourse(c);
                setLessons(sortLessons(c.lessons));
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
    }, [id]);

    // Các hàm này ném lỗi lên để LessonForm tự hiển thị
    const addLesson = async (payload) => {
        const { data } = await api.post(`/courses/${id}/lessons`, payload);
        setLessons((prev) => sortLessons([...prev, data.data]));
        setShowAdd(false);
    };

    const updateLesson = async (lessonId, payload) => {
        const { data } = await api.put(`/courses/${id}/lessons/${lessonId}`, payload);
        setLessons((prev) =>
            sortLessons(prev.map((l) => (l._id === lessonId ? { ...l, ...data.data } : l)))
        );
        setEditingId(null);
    };

    const deleteLesson = async (lesson) => {
        if (!window.confirm(`Xóa bài học "${lesson.title}"?`)) return;
        setError("");
        try {
            await api.delete(`/courses/${id}/lessons/${lesson._id}`);
            setLessons((prev) => prev.filter((l) => l._id !== lesson._id));
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    const uploadDocument = async (lessonId, e) => {
        const file = e.target.files[0];
        e.target.value = ""; // cho phép chọn lại cùng một file
        if (!file) return;

        if (file.type !== "application/pdf") {
            setError("Chỉ chấp nhận file PDF");
            return;
        }
        if (file.size > MAX_PDF_SIZE) {
            setError("File PDF vượt quá 10 MB");
            return;
        }

        setError("");
        setUploadingId(lessonId);
        try {
            const formData = new FormData();
            formData.append("document", file);
            const { data } = await api.post(`/courses/${id}/lessons/${lessonId}/document`, formData);
            setLessons((prev) => prev.map((l) => (l._id === lessonId ? { ...l, ...data.data } : l)));
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setUploadingId(null);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center py-20">
                <Spinner />
            </div>
        );
    }

    if (forbidden || !course) {
        return (
            <div>
                <Alert type="error">{forbidden ? "Bạn không có quyền với khóa học này." : error}</Alert>
                <Link
                    to="/teacher/courses"
                    className="mt-4 inline-block font-medium text-indigo-600 hover:underline"
                >
                    Về danh sách khóa học
                </Link>
            </div>
        );
    }

    return (
        <div>
            <Link to="/teacher/courses" className="text-sm text-indigo-600 hover:underline">
                ← Khóa học của tôi
            </Link>

            <div className="mt-2 mb-6 flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold">{course.title}</h1>
                    <p className="text-slate-500">Quản lý bài học ({lessons.length})</p>
                </div>
                <div className="flex gap-3 text-sm">
                    <Link
                        to={`/teacher/courses/${id}/edit`}
                        className="rounded-lg border border-slate-300 px-3 py-2 font-medium text-slate-700 hover:bg-slate-100"
                    >
                        Sửa thông tin
                    </Link>
                    <Link
                        to={`/courses/${id}`}
                        className="rounded-lg border border-slate-300 px-3 py-2 font-medium text-slate-700 hover:bg-slate-100"
                    >
                        Xem trang khóa học
                    </Link>
                </div>
            </div>

            <CourseManageTabs courseId={id} />

            <Alert type="error">{error}</Alert>

            <ul className="mt-4 space-y-3">
                {lessons.map((lesson) => (
                    <li key={lesson._id} className="rounded-xl border border-slate-200 bg-white p-4">
                        {editingId === lesson._id ? (
                            <LessonForm
                                initial={lesson}
                                submitLabel="Lưu bài học"
                                onSubmit={(payload) => updateLesson(lesson._id, payload)}
                                onCancel={() => setEditingId(null)}
                            />
                        ) : (
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="font-medium text-slate-900">
                                        <span className="mr-2 text-slate-400">{lesson.order}.</span>
                                        {lesson.title}
                                    </p>
                                    <div className="mt-1 flex flex-wrap gap-3 text-xs text-slate-500">
                                        <span>{lesson.videoUrl ? "Có video" : "Chưa có video"}</span>
                                        {lesson.documentUrl ? (
                                            <a
                                                href={assetUrl(lesson.documentUrl)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="font-medium text-indigo-600 hover:underline"
                                            >
                                                Xem tài liệu PDF
                                            </a>
                                        ) : (
                                            <span>Chưa có tài liệu</span>
                                        )}
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-3 text-sm">
                                    <label className="cursor-pointer font-medium text-indigo-600 hover:underline">
                                        {uploadingId === lesson._id
                                            ? "Đang tải..."
                                            : lesson.documentUrl
                                                ? "Thay PDF"
                                                : "Tải PDF"}
                                        <input
                                            type="file"
                                            accept="application/pdf"
                                            className="hidden"
                                            disabled={uploadingId === lesson._id}
                                            onChange={(e) => uploadDocument(lesson._id, e)}
                                        />
                                    </label>
                                    <button
                                        onClick={() => setEditingId(lesson._id)}
                                        className="font-medium text-indigo-600 hover:underline"
                                    >
                                        Sửa
                                    </button>
                                    <button
                                        onClick={() => deleteLesson(lesson)}
                                        className="font-medium text-red-600 hover:underline"
                                    >
                                        Xóa
                                    </button>
                                </div>
                            </div>
                        )}
                    </li>
                ))}
            </ul>

            {lessons.length === 0 && !showAdd && (
                <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
                    Khóa học chưa có bài học nào.
                </p>
            )}

            <div className="mt-4">
                {showAdd ? (
                    <LessonForm
                        submitLabel="Thêm bài học"
                        onSubmit={addLesson}
                        onCancel={() => setShowAdd(false)}
                    />
                ) : (
                    <button
                        onClick={() => setShowAdd(true)}
                        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                        + Thêm bài học
                    </button>
                )}
            </div>
        </div>
    );
};

export default LessonManagement;