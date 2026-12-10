import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { roleLabel } from "../components/Navbar";

// Menu theo vai trò. Các mục của Teacher và Admin sẽ được thêm khi làm các phần đó.
// `icon` chỉ dùng để hiển thị — không ảnh hưởng route.
const menus = {
    admin: [
        { to: "/admin", label: "Tổng quan", end: true, icon: "📊" },
        { to: "/admin/users", label: "Người dùng", icon: "👥" },
        { to: "/admin/categories", label: "Danh mục", icon: "🗂️" },
        { to: "/admin/courses", label: "Khóa học", icon: "📚" },
        { to: "/admin/audit-logs", label: "Nhật ký hoạt động", icon: "📝" },
    ],

    teacher: [
        { to: "/teacher", label: "Tổng quan", end: true, icon: "📊" },
        { to: "/teacher/courses", label: "Khóa học của tôi", end: true, icon: "📚" },
        { to: "/teacher/courses/new", label: "Tạo khóa học", icon: "➕" },
        { to: "/courses", label: "Khám phá khóa học", icon: "🔍" },
    ],

    student: [
        { to: "/student", label: "Tổng quan", end: true, icon: "📊" },
        { to: "/student/courses", label: "Khóa học của tôi", icon: "📚" },
        { to: "/student/assignments", label: "Bài tập", icon: "📝" },
        { to: "/student/grades", label: "Điểm số", icon: "🏅" },
        { to: "/student/progress", label: "Tiến độ học tập", icon: "📈" },
        { to: "/courses", label: "Khám phá khóa học", icon: "🔍" },
    ],
};

/* ------------------------------------------------------------------ */
/*  Class cho NavLink — desktop dạng sidebar, mobile dạng pill        */
/* ------------------------------------------------------------------ */
const linkClass = ({ isActive }) =>
    [
        "group flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition",
        "md:w-full",
        isActive
            ? "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-100"
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
    ].join(" ");

const DashboardLayout = () => {
    const { user } = useAuth();
    const links = menus[user.role] || [];

    return (
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 md:flex-row">
            {/* ============================================================ */}
            {/* SIDEBAR                                                       */}
            {/* ============================================================ */}
            <aside className="md:w-60 md:shrink-0">
                <div className="md:sticky md:top-20">
                    {/* Header người dùng */}
                    <div className="mb-3 hidden items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm md:flex">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-sm font-bold text-white">
                            {user?.fullName?.charAt(0)?.toUpperCase() || "?"}
                        </span>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900">
                                {user?.fullName}
                            </p>
                            <span className="mt-0.5 inline-block rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 ring-1 ring-indigo-100">
                                {roleLabel[user?.role] || "Thành viên"}
                            </span>
                        </div>
                    </div>

                    {/* Label nhỏ */}
                    <p className="mb-2 hidden px-1 text-[11px] font-semibold uppercase tracking-widest text-slate-400 md:block">
                        Menu
                    </p>

                    {/* Menu */}
                    <nav
                        className="flex gap-1 overflow-x-auto pb-1 md:flex-col md:overflow-visible md:pb-0"
                        aria-label="Menu bảng điều khiển"
                    >
                        {links.map((link) => (
                            <NavLink
                                key={link.to}
                                to={link.to}
                                end={link.end}
                                className={linkClass}
                            >
                                {link.icon && (
                                    <span className="text-base leading-none">
                                        {link.icon}
                                    </span>
                                )}
                                <span>{link.label}</span>
                            </NavLink>
                        ))}
                    </nav>

                    {/* Footer sidebar */}
                    <div className="mt-4 hidden rounded-2xl border border-dashed border-slate-200 bg-white p-3 md:block">
                        <p className="text-xs font-medium text-slate-700">
                            Cần hỗ trợ?
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                            Liên hệ phòng đào tạo nếu gặp sự cố khi sử dụng ClassHub.
                        </p>
                        <a
                            href="mailto:support@classhub.edu.vn"
                            className="mt-2 inline-block text-[11px] font-semibold text-indigo-600 hover:underline"
                        >
                            support@classhub.edu.vn
                        </a>
                    </div>
                </div>
            </aside>

            {/* ============================================================ */}
            {/* CONTENT                                                       */}
            {/* ============================================================ */}
            <div className="min-w-0 flex-1">
                <Outlet />
            </div>
        </div>
    );
};

export default DashboardLayout;