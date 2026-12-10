import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import { formatDateTime } from "../../utils/format";
import { parseCsv } from "../../utils/csv";
import { normalize } from "../../utils/userImport";
import CourseManageTabs from "../../components/CourseManageTabs";
import ProgressBar from "../../components/ProgressBar";
import Spinner from "../../components/Spinner";
import Alert from "../../components/Alert";

const MAX_FILE_SIZE = 1024 * 1024;
const MAX_IDENTIFIERS = 100;
const HEADER_WORDS = ["maso", "mssv", "masosinhvien", "usercode", "email"];

const StudentManagement = () => {
    const { id } = useParams();
    const [course, setCourse] = useState(null);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    const [idText, setIdText] = useState("");
    const [adding, setAdding] = useState(false);
    const [addResults, setAddResults] = useState(null);
    const [addError, setAddError] = useState("");

    useEffect(() => {
        let ignore = false;

        Promise.all([api.get(`/courses/${id}`), api.get(`/enrollments/course/${id}`)])
            .then(([courseRes, studentsRes]) => {
                if (ignore) return;
                setCourse(courseRes.data.data);
                setStudents(studentsRes.data.data);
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
    }, [id, reloadKey]);

    // Nạp danh sách từ file: lấy cột đầu tiên (mã số hoặc email), bỏ dòng tiêu đề nếu có
    const handleFile = async (e) => {
        const file = e.target.files[0];
        e.target.value = "";
        if (!file) return;

        setAddError("");
        if (file.size > MAX_FILE_SIZE) {
            setAddError("File vượt quá 1 MB");
            return;
        }

        const column = parseCsv(await file.text()).map((row) => (row[0] || "").trim());
        if (column.length && HEADER_WORDS.includes(normalize(column[0]))) column.shift();
        setIdText(column.filter(Boolean).join("\n"));
    };

    const handleAdd = async () => {
        setAddError("");
        setAddResults(null);

        const identifiers = [...new Set(idText.split(/[\s,;]+/).filter(Boolean))];
        if (identifiers.length === 0) {
            setAddError("Vui lòng nhập ít nhất một mã số hoặc email");
            return;
        }
        if (identifiers.length > MAX_IDENTIFIERS) {
            setAddError(`Mỗi lần thêm tối đa ${MAX_IDENTIFIERS} sinh viên`);
            return;
        }

        setAdding(true);
        try {
            const { data } = await api.post(`/enrollments/course/${id}/students`, { identifiers });
            setAddResults(data.results);
            // Chỉ giữ lại các mục bị lỗi trong ô nhập để sửa và thử lại
            setIdText(
                data.results
                    .filter((r) => r.status === "error")
                    .map((r) => r.identifier)
                    .join("\n")
            );
            setReloadKey((k) => k + 1);
        } catch (err) {
            setAddError(getErrorMessage(err));
        } finally {
            setAdding(false);
        }
    };

    const handleRemove = async (enrollment) => {
        const name = enrollment.student.fullName;
        const ok = window.confirm(
            `Xóa ${name} khỏi lớp?\nBài nộp và điểm của sinh viên này trong khóa học cũng bị xóa. Không thể hoàn tác.`
        );
        if (!ok) return;

        setError("");
        try {
            await api.delete(`/enrollments/course/${id}/students/${enrollment.student._id}`);
            setReloadKey((k) => k + 1);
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

    if (!course) {
        return (
            <div>
                <Alert type="error">{error || "Không tải được khóa học"}</Alert>
                <Link
                    to="/teacher/courses"
                    className="mt-4 inline-block font-medium text-indigo-600 hover:underline"
                >
                    Về danh sách khóa học
                </Link>
            </div>
        );
    }

    const remaining = course.capacity ? Math.max(course.capacity - students.length, 0) : null;

    return (
        <div>
            <Link to="/teacher/courses" className="text-sm text-indigo-600 hover:underline">
                ← Khóa học của tôi
            </Link>
            <h1 className="mt-2 text-2xl font-bold">{course.title}</h1>
            <p className="mb-6 text-sm text-slate-500">
                {course.code ? `${course.code} · ` : ""}
                {course.semester ? `${course.semester} · ` : ""}
                Sĩ số: {students.length}
                {course.capacity ? `/${course.capacity} (còn ${remaining} chỗ)` : " (không giới hạn)"} · Ghi danh tự
                do: {course.allowSelfEnroll === false ? "Đóng" : "Mở"}
            </p>

            <CourseManageTabs courseId={id} />

            <Alert type="error">{error}</Alert>

            {/* Thêm sinh viên vào lớp */}
            <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="font-semibold">Thêm sinh viên vào lớp</h2>
                <p className="mt-1 text-sm text-slate-500">
                    Nhập mã số sinh viên hoặc email nhà trường, mỗi dòng một mục (tối đa {MAX_IDENTIFIERS}). Hoặc nạp
                    từ file CSV/TXT, cột đầu tiên là mã số hoặc email.
                </p>

                <div className="mt-3 space-y-3">
                    <Alert type="error">{addError}</Alert>
                    <textarea
                        rows={5}
                        value={idText}
                        onChange={(e) => setIdText(e.target.value)}
                        placeholder={"SV2024001\nSV2024002\nan.nv@classhub.edu.vn"}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            onClick={handleAdd}
                            disabled={adding}
                            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                        >
                            {adding ? "Đang thêm..." : "Thêm vào lớp"}
                        </button>
                        <label className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                            Nạp từ file CSV/TXT
                            <input
                                type="file"
                                accept=".csv,.txt,text/csv,text/plain"
                                className="hidden"
                                onChange={handleFile}
                            />
                        </label>
                    </div>
                </div>

                {addResults && (
                    <ul className="mt-4 divide-y divide-slate-100 overflow-hidden rounded-lg border border-slate-200 text-sm">
                        {addResults.map((r) => (
                            <li key={r.identifier} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                                <span>
                                    <span className="font-medium">{r.student?.fullName || r.identifier}</span>
                                    {r.student?.userCode && (
                                        <span className="ml-2 text-xs text-slate-500">{r.student.userCode}</span>
                                    )}
                                </span>
                                {r.status === "added" ? (
                                    <span className="text-green-700">Đã thêm</span>
                                ) : (
                                    <span className="text-red-700">
                                        {r.identifier}: {r.error}
                                    </span>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            {/* Danh sách sinh viên */}
            {students.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
                    Chưa có sinh viên nào trong lớp này.
                </p>
            ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                    <table className="w-full min-w-176 text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                            <tr>
                                <th className="px-4 py-3 font-medium">Sinh viên</th>
                                <th className="px-4 py-3 font-medium">Ngày ghi danh</th>
                                <th className="w-56 px-4 py-3 font-medium">Tiến độ</th>
                                <th className="px-4 py-3 font-medium">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {students.map((s) => (
                                <tr key={s._id}>
                                    <td className="px-4 py-3">
                                        <p className="font-medium text-slate-900">
                                            {s.student.fullName}
                                            {s.student.isActive === false && (
                                                <span className="ml-2 rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
                                                    Bị khóa
                                                </span>
                                            )}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            {s.student.userCode ? `${s.student.userCode} · ` : ""}
                                            {s.student.email}
                                        </p>
                                    </td>
                                    <td className="px-4 py-3 text-slate-600">{formatDateTime(s.enrolledAt)}</td>
                                    <td className="px-4 py-3">
                                        <ProgressBar value={s.progress} />
                                    </td>
                                    <td className="px-4 py-3">
                                        <button
                                            onClick={() => handleRemove(s)}
                                            className="font-medium text-red-600 hover:underline"
                                        >
                                            Xóa khỏi lớp
                                        </button>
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

export default StudentManagement;