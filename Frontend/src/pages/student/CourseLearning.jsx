import { useEffect, useState } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import { assetUrl } from "../../utils/assetUrl";
import { getEmbedUrl, isHttpUrl } from "../../utils/video";
import ProgressBar from "../../components/ProgressBar";
import AnnouncementList from "../../components/AnnouncementList";
import QASection from "../../components/QASection";
import Spinner from "../../components/Spinner";
import Alert from "../../components/Alert";

const CourseLearning = () => {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const requestedLesson = searchParams.get("lesson");
    const [course, setCourse] = useState(null);
    const [enrollment, setEnrollment] = useState(null); // { completedLessons, progress }
    const [currentId, setCurrentId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [notEnrolled, setNotEnrolled] = useState(false);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const [announcements, setAnnouncements] = useState([]);

    useEffect(() => {
        let ignore = false;

        const load = async () => {
            setLoading(true);
            setError("");
            setNotEnrolled(false);
            try {
                // Kiểm tra ghi danh trước: chưa ghi danh (hoặc khóa học không tồn tại) thì chuyển về trang chi tiết
                const enrollRes = await api.get(`/enrollments/my/${id}`).catch((err) => {
                    if (err.response?.status === 404) return null;
                    throw err;
                });
                if (ignore) return;
                if (!enrollRes) {
                    setNotEnrolled(true);
                    return;
                }

                const [courseRes, announcementsRes] = await Promise.all([
                    api.get(`/courses/${id}`),
                    api.get(`/announcements/course/${id}`),
                ]);
                if (ignore) return;

                setAnnouncements(announcementsRes.data.data);

                const c = courseRes.data.data;
                const done = enrollRes.data.data.completedLessons.map(String);
                setCourse(c);
                setEnrollment({ completedLessons: done, progress: enrollRes.data.data.progress });

                // Mở bài chưa học đầu tiên, nếu học hết rồi thì mở bài đầu
                const firstUndone = c.lessons.find((l) => !done.includes(l._id));
                const requested = c.lessons.find((l) => l._id === requestedLesson);
                setCurrentId((requested || firstUndone || c.lessons[0])?._id ?? null);
            } catch (err) {
                if (!ignore) setError(getErrorMessage(err));
            } finally {
                if (!ignore) setLoading(false);
            }
        };

        load();
        return () => {
            ignore = true;
        };
    }, [id, requestedLesson]);

    const toggleComplete = async (lessonId) => {
        const isDone = enrollment.completedLessons.includes(lessonId);
        setSaving(true);
        setError("");
        try {
            const { data } = await api.patch(`/enrollments/${id}/lessons/${lessonId}`, {
                completed: !isDone,
            });
            setEnrollment({
                completedLessons: data.data.completedLessons.map(String),
                progress: data.data.progress,
            });
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    if (notEnrolled) return <Navigate to={`/courses/${id}`} replace />;

    if (loading) {
        return (
            <div className="flex justify-center py-24">
                <Spinner />
            </div>
        );
    }

    if (!course) {
        return (
            <div className="mx-auto max-w-3xl px-4 py-16 text-center">
                <Alert type="error">{error || "Không tải được khóa học"}</Alert>
                <Link
                    to="/student/courses"
                    className="mt-4 inline-block font-medium text-indigo-600 hover:underline"
                >
                    Về khóa học của tôi
                </Link>
            </div>
        );
    }

    const lessons = course.lessons;
    const currentIndex = lessons.findIndex((l) => l._id === currentId);
    const lesson = lessons[currentIndex];
    const embedUrl = lesson ? getEmbedUrl(lesson.videoUrl) : null;
    const isDone = lesson ? enrollment.completedLessons.includes(lesson._id) : false;

    return (
        <div className="mx-auto max-w-6xl px-4 py-8">
            <Link to="/student/courses" className="text-sm text-indigo-600 hover:underline">
                ← Khóa học của tôi
            </Link>
            <h1 className="mt-2 text-2xl font-bold">{course.title}</h1>
            <div className="mt-3 max-w-md">
                <ProgressBar value={enrollment.progress} />
            </div>

            <div className="mt-6">
                <Alert type="error">{error}</Alert>
            </div>

            <AnnouncementList announcements={announcements} />

            {lessons.length === 0 ? (
                <p className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
                    Khóa học chưa có bài học nào.
                </p>
            ) : (
                <div className="mt-6 grid gap-6 lg:grid-cols-3">
                    {/* Danh sách bài học */}
                    <aside className="h-fit overflow-hidden rounded-xl border border-slate-200 bg-white lg:order-2">
                        <h2 className="border-b border-slate-200 px-4 py-3 font-semibold">Danh sách bài học</h2>
                        <ol className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
                            {lessons.map((l, index) => {
                                const done = enrollment.completedLessons.includes(l._id);
                                const active = l._id === currentId;
                                return (
                                    <li key={l._id}>
                                        <button
                                            onClick={() => setCurrentId(l._id)}
                                            className={`flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-sm transition ${active ? "bg-indigo-50 font-medium text-indigo-700" : "hover:bg-slate-50"
                                                }`}
                                        >
                                            <span>
                                                <span className="mr-2 text-slate-400">{index + 1}.</span>
                                                {l.title}
                                            </span>
                                            {done && <span className="shrink-0 text-green-600">✓</span>}
                                        </button>
                                    </li>
                                );
                            })}
                        </ol>
                    </aside>

                    {/* Nội dung bài học */}
                    <section className="rounded-xl border border-slate-200 bg-white p-6 lg:order-1 lg:col-span-2">
                        <h2 className="text-xl font-semibold">{lesson.title}</h2>

                        {lesson.videoUrl &&
                            (embedUrl ? (
                                <div className="mt-4 aspect-video overflow-hidden rounded-xl bg-black">
                                    <iframe
                                        src={embedUrl}
                                        title={lesson.title}
                                        className="h-full w-full"
                                        allow="accelerometer; encrypted-media; picture-in-picture"
                                        allowFullScreen
                                    />
                                </div>
                            ) : (
                                isHttpUrl(lesson.videoUrl) && (
                                    <a
                                        href={lesson.videoUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-4 inline-block font-medium text-indigo-600 hover:underline"
                                    >
                                        Mở video bài học
                                    </a>
                                )
                            ))}

                        {lesson.content && (
                            <p className="mt-4 whitespace-pre-line text-slate-700">{lesson.content}</p>
                        )}

                        {lesson.documentUrl && (
                            <a
                                href={assetUrl(lesson.documentUrl)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-4 inline-block rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                            >
                                Tải tài liệu (PDF)
                            </a>
                        )}

                        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setCurrentId(lessons[currentIndex - 1]._id)}
                                    disabled={currentIndex <= 0}
                                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                                >
                                    Bài trước
                                </button>
                                <button
                                    onClick={() => setCurrentId(lessons[currentIndex + 1]._id)}
                                    disabled={currentIndex >= lessons.length - 1}
                                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                                >
                                    Bài tiếp
                                </button>
                            </div>

                            <button
                                onClick={() => toggleComplete(lesson._id)}
                                disabled={saving}
                                className={`rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-60 ${isDone
                                    ? "border border-green-300 bg-green-50 text-green-700 hover:bg-green-100"
                                    : "bg-indigo-600 text-white hover:bg-indigo-700"
                                    }`}
                            >
                                {isDone ? "✓ Đã hoàn thành (bấm để bỏ)" : "Đánh dấu hoàn thành"}
                            </button>
                        </div>

                        <div className="mt-8 border-t border-slate-200 pt-6">
                            <QASection key={lesson._id} courseId={id} lessonId={lesson._id} allowAsk />
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
};

export default CourseLearning;