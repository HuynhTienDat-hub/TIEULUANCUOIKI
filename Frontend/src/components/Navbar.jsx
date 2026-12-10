import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Avatar from "./Avatar";
import NotificationBell from "./NotificationBell";

// eslint-disable-next-line react-refresh/only-export-components
export const roleLabel = {
    admin: "Quản trị viên",
    teacher: "Giảng viên",
    student: "Sinh viên",
};

/* ------------------------------------------------------------------ */
/*  Helper: class cho NavLink                                          */
/* ------------------------------------------------------------------ */
const navItemClass = ({ isActive }) =>
    [
        "rounded-lg px-3 py-2 text-sm font-medium transition",
        isActive
            ? "bg-indigo-50 text-indigo-700"
            : "text-slate-600 hover:bg-slate-100 hover:text-indigo-600",
    ].join(" ");

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const { pathname } = useLocation();

    const [mobileOpen, setMobileOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false); // dropdown user
    const menuRef = useRef(null);

    // Đóng menu khi đổi route
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setMobileOpen(false);
        setMenuOpen(false);
    }, [pathname]);

    // Click ra ngoài để đóng dropdown user
    useEffect(() => {
        const onClick = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", onClick);
        return () => document.removeEventListener("mousedown", onClick);
    }, []);

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const showDashboard = user && !user.mustChangePassword;

    return (
        <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/70">
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
                {/* ============================================================ */}
                {/* LOGO                                                          */}
                {/* ============================================================ */}
                <Link to="/" className="flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-fuchsia-600 text-sm font-bold text-white shadow-sm">
                        CH
                    </span>
                    <span className="text-lg font-bold tracking-tight text-slate-900">
                        Class<span className="text-indigo-600">Hub</span>
                    </span>
                </Link>

                {/* ============================================================ */}
                {/* DESKTOP NAV                                                   */}
                {/* ============================================================ */}
                <nav className="hidden items-center gap-1 md:flex">
                    <NavLink to="/courses" className={navItemClass}>
                        Khóa học
                    </NavLink>

                    {showDashboard && (
                        <NavLink to={`/${user.role}`} className={navItemClass}>
                            Bảng điều khiển
                        </NavLink>
                    )}

                    {/* Nếu đang bắt buộc đổi mật khẩu, chỉ hiện link đổi mật khẩu */}
                    {user?.mustChangePassword && (
                        <NavLink to="/change-password" className={navItemClass}>
                            Đổi mật khẩu
                        </NavLink>
                    )}
                </nav>

                {/* ============================================================ */}
                {/* RIGHT SIDE                                                    */}
                {/* ============================================================ */}
                <div className="flex items-center gap-2">
                    {user ? (
                        <>
                            {showDashboard && (
                                <div className="hidden md:block">
                                    <NotificationBell />
                                </div>
                            )}

                            {/* Dropdown user */}
                            <div className="relative" ref={menuRef}>
                                <button
                                    type="button"
                                    onClick={() => setMenuOpen((v) => !v)}
                                    className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-1.5 py-1 pr-3 transition hover:border-indigo-200 hover:bg-slate-50"
                                    aria-haspopup="menu"
                                    aria-expanded={menuOpen}
                                >
                                    <Avatar
                                        name={user.fullName}
                                        src={user.avatar}
                                        size="sm"
                                    />
                                    <span className="hidden max-w-[12rem] truncate text-sm font-medium text-slate-700 sm:inline">
                                        {user.fullName}
                                    </span>
                                    <svg
                                        className={`h-4 w-4 text-slate-400 transition-transform ${menuOpen ? "rotate-180" : ""
                                            }`}
                                        viewBox="0 0 20 20"
                                        fill="currentColor"
                                        aria-hidden="true"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                </button>

                                {/* Menu */}
                                {menuOpen && (
                                    <div
                                        role="menu"
                                        className="absolute right-0 mt-2 w-56 origin-top-right overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg shadow-slate-900/10"
                                    >
                                        <div className="border-b border-slate-100 px-4 py-3">
                                            <p className="truncate text-sm font-semibold text-slate-900">
                                                {user.fullName}
                                            </p>
                                            <p className="mt-0.5 text-xs text-indigo-600">
                                                {roleLabel[user.role]}
                                            </p>
                                        </div>

                                        <div className="py-1">
                                            <Link
                                                to="/profile"
                                                className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
                                            >
                                                <span>👤</span> Hồ sơ cá nhân
                                            </Link>
                                            <Link
                                                to="/change-password"
                                                className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
                                            >
                                                <span>🔑</span> Đổi mật khẩu
                                            </Link>
                                        </div>

                                        <div className="border-t border-slate-100 py-1">
                                            <button
                                                onClick={handleLogout}
                                                className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                                            >
                                                <span>↩</span> Đăng xuất
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="hidden items-center gap-2 md:flex">
                            <Link
                                to="/login"
                                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-indigo-600"
                            >
                                Đăng nhập
                            </Link>
                            <Link
                                to="/login"
                                className="rounded-lg bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:from-indigo-500 hover:to-fuchsia-500"
                            >
                                Bắt đầu học
                            </Link>
                        </div>
                    )}

                    {/* Hamburger (mobile) */}
                    <button
                        type="button"
                        onClick={() => setMobileOpen((v) => !v)}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 md:hidden"
                        aria-label="Mở menu"
                        aria-expanded={mobileOpen}
                    >
                        {mobileOpen ? (
                            <svg
                                className="h-5 w-5"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                                aria-hidden="true"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                                    clipRule="evenodd"
                                />
                            </svg>
                        ) : (
                            <svg
                                className="h-5 w-5"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                                aria-hidden="true"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm1 4a1 1 0 100 2h12a1 1 0 100-2H4z"
                                    clipRule="evenodd"
                                />
                            </svg>
                        )}
                    </button>
                </div>
            </div>

            {/* ============================================================ */}
            {/* MOBILE MENU                                                   */}
            {/* ============================================================ */}
            {mobileOpen && (
                <div className="border-t border-slate-200 bg-white md:hidden">
                    <nav className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3">
                        <NavLink to="/courses" className={navItemClass}>
                            Khóa học
                        </NavLink>

                        {user ? (
                            <>
                                {showDashboard && (
                                    <NavLink to={`/${user.role}`} className={navItemClass}>
                                        Bảng điều khiển
                                    </NavLink>
                                )}
                                <NavLink to="/profile" className={navItemClass}>
                                    Hồ sơ cá nhân
                                </NavLink>
                                <NavLink to="/change-password" className={navItemClass}>
                                    Đổi mật khẩu
                                </NavLink>
                                {showDashboard && (
                                    <div className="flex items-center justify-between rounded-lg px-3 py-2">
                                        <span className="text-sm text-slate-600">Thông báo</span>
                                        <NotificationBell />
                                    </div>
                                )}
                                <button
                                    onClick={handleLogout}
                                    className="mt-1 rounded-lg border border-rose-200 px-3 py-2 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                                >
                                    Đăng xuất
                                </button>
                            </>
                        ) : (
                            <>
                                <NavLink to="/login" className={navItemClass}>
                                    Đăng nhập
                                </NavLink>
                                <Link
                                    to="/login"
                                    className="mt-1 rounded-lg bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-4 py-2 text-center text-sm font-semibold text-white"
                                >
                                    Bắt đầu học
                                </Link>
                            </>
                        )}
                    </nav>
                </div>
            )}
        </header>
    );
};

export default Navbar;