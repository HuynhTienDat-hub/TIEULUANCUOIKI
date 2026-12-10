import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import StatCard from "../../components/StatCard";
import ProgressBar from "../../components/ProgressBar";
import Spinner from "../../components/Spinner";
import Alert from "../../components/Alert";

const LearningProgress = () => {
    const [enrollments, setEnrollments] = useState([]);
    const [assignmentStats, setAssignmentStats] = useState({}); // { courseId: { total, submitted } }
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let ignore = false;

        Promise.all([api.get("/enrollments/my"), api.get("/assignments/my")])
            .then(([enrollRes, assignRes]) => {
                if (ignore) return;
                const stats = {};
                for (const a of assignRes.data.data) {
                    const courseId = a.course?._id;
                    if (!courseId) continue;
                    stats[courseId] = stats[courseId] || { total: 0, submitted: 0 };
                    stats[courseId].total += 1;
                    if (a.mySubmission) stats[courseId].submitted += 1;
                }
                setEnrollments(enrollRes.data.data);
                setAssignmentStats(stats);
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

    const totalLessons = enrollments.reduce((sum, e) => sum + e.totalLessons, 0);
    const doneLessons = enrollments.reduce((sum, e) => sum + e.completedLessons.length, 0);
    const totalAssignments = Object.values(assignmentStats).reduce((sum, s) => sum + s.total, 0);
    const submittedAssignments = Object.values(assignmentStats).reduce(
        (sum, s) => sum + s.submitted,
        0
    );

    return (
        <div>
            <h1 className="text-2xl font-bold">Tiến độ học tập</h1>
            <p className="mb-6 text-slate-500">Theo dõi bài học và bài tập của từng khóa học</p>

            <Alert type="error">{error}</Alert>

            {loading ? (
                <div className="flex justify-center py-20">
                    <Spinner />
                </div>
            ) : enrollments.length === 0 && !error ? (
                <p className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
                    Bạn chưa ghi danh khóa học nào.{" "}
                    <Link to="/courses" className="font-medium text-indigo-600 hover:underline">
                        Khám phá khóa học
                    </Link>
                </p>
            ) : (
                <>
                    <div className="mb-6 grid gap-4 sm:grid-cols-3">
                        <StatCard label="Khóa học" value={enrollments.length} />
                        <StatCard label="Bài học hoàn thành" value={`${doneLessons}/${totalLessons}`} />
                        <StatCard label="Bài tập đã nộp" value={`${submittedAssignments}/${totalAssignments}`} />
                    </div>

                    <div className="space-y-4">
                        {enrollments.map((e) => {
                            const stats = assignmentStats[e.course._id] || { total: 0, submitted: 0 };
                            return (
                                <div
                                    key={e._id}
                                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h2 className="font-semibold text-slate-900">{e.course.title}</h2>
                                        <Link
                                            to={`/student/courses/${e.course._id}/learn`}
                                            className="text-sm font-medium text-indigo-600 hover:underline"
                                        >
                                            Vào học
                                        </Link>
                                    </div>

                                    <div className="mt-3">
                                        <ProgressBar value={e.progress} />
                                    </div>

                                    <p className="mt-3 text-sm text-slate-500">
                                        Bài học: {e.completedLessons.length}/{e.totalLessons} · Bài tập đã nộp:{" "}
                                        {stats.submitted}/{stats.total}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </>
            )}
        </div>
    );
};

export default LearningProgress;