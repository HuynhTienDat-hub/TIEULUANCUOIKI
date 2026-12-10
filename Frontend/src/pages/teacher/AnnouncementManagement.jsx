import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import { formatDateTime } from "../../utils/format";
import AnnouncementForm from "../../components/AnnouncementForm";
import CourseManageTabs from "../../components/CourseManageTabs";
import Spinner from "../../components/Spinner";
import Alert from "../../components/Alert";

// Ghim trước, mới nhất trước
const sortAnnouncements = (list) =>
    [...list].sort(
        (a, b) =>
            Number(b.pinned) - Number(a.pinned) || new Date(b.createdAt) - new Date(a.createdAt)
    );

const AnnouncementManagement = () => {
    const { id } = useParams();
    const [course, setCourse] = useState(null);
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [forbidden, setForbidden] = useState(false);
    const [error, setError] = useState("");
    const [showAdd, setShowAdd] = useState(false);
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        let ignore = false;

        Promise.all([api.get(`/courses/${id}`), api.get(`/announcements/course/${id}`)])
            .then(([courseRes, announcementsRes]) => {
                if (ignore) return;
                const c = courseRes.data.data;
                if (!c.access.isOwner) {
                    setForbidden(true);
                    return;
                }
                setCourse(c);
                setAnnouncements(announcementsRes.data.data);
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

    // Các hàm này ném lỗi lên để AnnouncementForm tự hiển thị
    const addAnnouncement = async (payload) => {
        const { data } = await api.post("/announcements", { courseId: id, ...payload });
        setAnnouncements((prev) => sortAnnouncements([data.data, ...prev]));
        setShowAdd(false);
    };

    const updateAnnouncement = async (announcementId, payload) => {
        const { data } = await api.put(`/announcements/${announcementId}`, payload);
        setAnnouncements((prev) =>
            sortAnnouncements(prev.map((a) => (a._id === announcementId ? data.data : a)))
        );
        setEditingId(null);
    };

    const deleteAnnouncement = async (announcement) => {
        if (!window.confirm(`Xóa thông báo "${announcement.title}"?`)) return;
        setError("");
        try {
            await api.delete(`/announcements/${announcement._id}`);
            setAnnouncements((prev) => prev.filter((a) => a._id !== announcement._id));
        } catch (err) {
            setError(getErrorMessage(err));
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
            <h1 className="mt-2 mb-6 text-2xl font-bold">{course.title}</h1>

            <CourseManageTabs courseId={id} />

            <Alert type="error">{error}</Alert>
            <p className="mb-4 text-sm text-slate-500">
                Khi bạn đăng thông báo, toàn bộ sinh viên trong lớp nhận được thông báo trên chuông.
            </p>

            <ul className="space-y-3">
                {announcements.map((a) => (
                    <li key={a._id} className="rounded-xl border border-slate-200 bg-white p-4">
                        {editingId === a._id ? (
                            <AnnouncementForm
                                initial={a}
                                submitLabel="Lưu thông báo"
                                onSubmit={(payload) => updateAnnouncement(a._id, payload)}
                                onCancel={() => setEditingId(null)}
                            />
                        ) : (
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className="font-medium text-slate-900">{a.title}</p>
                                        {a.pinned && (
                                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                                                Đã ghim
                                            </span>
                                        )}
                                    </div>
                                    <p className="mt-1 text-xs text-slate-500">{formatDateTime(a.createdAt)}</p>
                                    <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{a.content}</p>
                                </div>
                                <div className="flex gap-3 text-sm">
                                    <button
                                        onClick={() => setEditingId(a._id)}
                                        className="font-medium text-indigo-600 hover:underline"
                                    >
                                        Sửa
                                    </button>
                                    <button
                                        onClick={() => deleteAnnouncement(a)}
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

            {announcements.length === 0 && !showAdd && (
                <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
                    Chưa có thông báo nào.
                </p>
            )}

            <div className="mt-4">
                {showAdd ? (
                    <AnnouncementForm
                        submitLabel="Đăng thông báo"
                        onSubmit={addAnnouncement}
                        onCancel={() => setShowAdd(false)}
                    />
                ) : (
                    <button
                        onClick={() => setShowAdd(true)}
                        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                        + Đăng thông báo
                    </button>
                )}
            </div>
        </div>
    );
};

export default AnnouncementManagement;