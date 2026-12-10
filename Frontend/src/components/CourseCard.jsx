import { Link } from "react-router-dom";
import { assetUrl } from "../utils/assetUrl";

const CourseCard = ({ course }) => (
    <Link
        to={`/courses/${course._id}`}
        className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
    >
        {course.thumbnail ? (
            <img
                src={assetUrl(course.thumbnail)}
                alt={course.title}
                className="h-40 w-full object-cover"
                loading="lazy"
            />
        ) : (
            <div className="flex h-40 items-center justify-center bg-linear-to-br from-indigo-500 to-purple-500 text-5xl font-bold text-white">
                {course.title.charAt(0).toUpperCase()}
            </div>
        )}

        <div className="flex flex-1 flex-col p-4">
            <div className="mb-2 flex items-center gap-2 text-xs">
                {course.category && (
                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700">
                        {course.category.name}
                    </span>
                )}

                {course.code && (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
                        {course.code}
                    </span>
                )}
                {course.semester && <span className="text-slate-400">{course.semester}</span>}

                {course.status === "draft" && (
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 font-medium text-amber-700">
                        Nháp
                    </span>
                )}
            </div>

            <h3 className="line-clamp-2 font-semibold text-slate-900 group-hover:text-indigo-600">
                {course.title}
            </h3>
            <p className="mt-1 line-clamp-2 text-sm text-slate-500">{course.description}</p>

            <div className="mt-auto flex items-center justify-between pt-4 text-xs text-slate-500">
                <span>{course.teacher?.fullName}</span>
                <span>{course.lessonCount} bài học</span>
            </div>
        </div>
    </Link>
);

export default CourseCard;