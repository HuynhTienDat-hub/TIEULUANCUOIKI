import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import { formatDateTime } from "../../utils/format";
import AssignmentForm from "../../components/AssignmentForm";
import CourseManageTabs from "../../components/CourseManageTabs";
import Spinner from "../../components/Spinner";
import Alert from "../../components/Alert";

const sortByDueDate = (list) => [...list].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

const AssignmentManagement = () => {
    const { id } = useParams();
    const [course, setCourse] = useState(null);
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [forbidden, setForbidden] = useState(false);
    const [error, setError] = useState("");
    const [showAdd, setShowAdd] = useState(false);
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        let ignore = false;

        Promise.all([api.get(`/courses/${id}`), api.get(`/assignments/course/${id}`)])
            .then(([courseRes, assignmentsRes]) => {
                if (ignore) return;
                const c = courseRes.data.data;
                if (!c.access.isOwner) {
                    setForbidden(true);
                    return;
                }
                setCourse(c);
                setAssignments(assignmentsRes.data.data);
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

    // Các hàm này ném lỗi lên để AssignmentForm tự hiển thị
    const addAssignment = async (payload) => {
        const { data } = await api.post("/assignments", { courseId: id, ...payload });
        setAssignments((prev) =>
            sortByDueDate([...prev, { ...data.data, submissionCount: 0, gradedCount: 0 }])
        );
        setShowAdd(false);
    };

    const updateAssignment = async (assignmentId, payload) => {
        const { data } = await api.put(`/assignments/${assignmentId}`, payload);
        setAssignments((prev) =>
            sortByDueDate(prev.map((a) => (a._id === assignmentId ? { ...a, ...data.data } : a)))
        );
        setEditingId(null);
    };

    const deleteAssignment = async (assignment) => {
        const ok = window.confirm(
            `Xóa bài tập "${assignment.title}"?\nToàn bộ bài nộp của sinh viên cho bài này cũng bị xóa. Không thể hoàn tác.`
        );
        if (!ok) return;

        setError("");
        try {
            await api.delete(`/assignments/${assignment._id}`);
            setAssignments((prev) => prev.filter((a) => a._id !== assignment._id));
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

            <ul className="mt-4 space-y-3">
                {assignments.map((a) => (
                    <li key={a._id} className="rounded-xl border border-slate-200 bg-white p-4">
                        {editingId === a._id ? (
                            <AssignmentForm
                                initial={a}
                                submitLabel="Lưu bài tập"
                                onSubmit={(payload) => updateAssignment(a._id, payload)}
                                onCancel={() => setEditingId(null)}
                            />
                        ) : (
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="font-medium text-slate-900">{a.title}</p>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Hạn nộp: {formatDateTime(a.dueDate)} · Điểm tối đa: {a.maxScore}
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500">
                                        {a.submissionCount} bài nộp · {a.gradedCount} đã chấm
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-3 text-sm">
                                    <Link
                                        to={`/teacher/assignments/${a._id}/submissions`}
                                        className="font-medium text-indigo-600 hover:underline"
                                    >
                                        Bài nộp
                                    </Link>
                                    <button
                                        onClick={() => setEditingId(a._id)}
                                        className="font-medium text-indigo-600 hover:underline"
                                    >
                                        Sửa
                                    </button>
                                    <button
                                        onClick={() => deleteAssignment(a)}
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

            {assignments.length === 0 && !showAdd && (
                <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
                    Khóa học chưa có bài tập nào.
                </p>
            )}

            <div className="mt-4">
                {showAdd ? (
                    <AssignmentForm
                        submitLabel="Tạo bài tập"
                        onSubmit={addAssignment}
                        onCancel={() => setShowAdd(false)}
                    />
                ) : (
                    <button
                        onClick={() => setShowAdd(true)}
                        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                        + Tạo bài tập
                    </button>
                )}
            </div>
        </div>
    );
};

export default AssignmentManagement;