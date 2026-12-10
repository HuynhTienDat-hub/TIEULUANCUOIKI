import { Link } from "react-router-dom";
import { assetUrl } from "../utils/assetUrl";
import ProgressBar from "./ProgressBar";

const EnrolledCourseCard = ({ enrollment }) => {
    const { course, progress, completedLessons, totalLessons } = enrollment;

    return (
        <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {course.thumbnail ? (
                <img
                    src={assetUrl(course.thumbnail)}
                    alt={course.title}
                    className="h-36 w-full object-cover"
                    loading="lazy"
                />
            ) : (
                <div className="flex h-36 items-center justify-center bg-linear-to-br from-indigo-500 to-purple-500 text-5xl font-bold text-white">
                    {course.title.charAt(0).toUpperCase()}
                </div>
            )}

            <div className="flex flex-1 flex-col gap-3 p-4">
                <div>
                    {course.code && (
                        <p className="mb-1 text-xs font-medium text-indigo-600">
                            {course.code}
                            {course.semester ? ` · ${course.semester}` : ""}
                        </p>
                    )}
                    <h3 className="line-clamp-2 font-semibold text-slate-900">{course.title}</h3>
                    <p className="mt-1 text-xs text-slate-500">
                        {course.teacher?.fullName} · {completedLessons.length}/{totalLessons} bài học
                    </p>
                </div>

                <ProgressBar value={progress} />

                <Link
                    to={`/student/courses/${course._id}/learn`}
                    className="mt-auto rounded-lg bg-indigo-600 py-2 text-center text-sm font-medium text-white hover:bg-indigo-700"
                >
                    {progress === 0 ? "Bắt đầu học" : progress === 100 ? "Xem lại" : "Tiếp tục học"}
                </Link>
            </div>
        </div>
    );
};

export default EnrolledCourseCard;