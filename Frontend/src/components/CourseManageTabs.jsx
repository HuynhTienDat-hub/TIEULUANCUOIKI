import { NavLink } from "react-router-dom";

const CourseManageTabs = ({ courseId }) => {
    const tabs = [
        { to: `/teacher/courses/${courseId}/lessons`, label: "Bài học" },
        { to: `/teacher/courses/${courseId}/students`, label: "Sinh viên" },
        { to: `/teacher/courses/${courseId}/assignments`, label: "Bài tập" },
        { to: `/teacher/courses/${courseId}/announcements`, label: "Thông báo" },
        { to: `/teacher/courses/${courseId}/questions`, label: "Hỏi đáp" },
    ];

    return (
        <nav className="mb-6 flex gap-1 border-b border-slate-200">
            {tabs.map((tab) => (
                <NavLink
                    key={tab.to}
                    to={tab.to}
                    className={({ isActive }) =>
                        `-mb-px border-b-2 px-4 py-2 text-sm font-medium transition ${isActive
                            ? "border-indigo-600 text-indigo-600"
                            : "border-transparent text-slate-500 hover:text-slate-800"
                        }`
                    }
                >
                    {tab.label}
                </NavLink>
            ))}
        </nav>
    );
};

export default CourseManageTabs;