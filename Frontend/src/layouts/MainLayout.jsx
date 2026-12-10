import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";

const MainLayout = () => {
    const { pathname } = useLocation();
    const [showTop, setShowTop] = useState(false);

    // Cuộn lên đầu mỗi khi đổi route
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, [pathname]);

    // Hiện nút back-to-top khi cuộn đủ xa
    useEffect(() => {
        const onScroll = () => setShowTop(window.scrollY > 400);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <div className="flex min-h-screen flex-col bg-slate-50 text-slate-800 antialiased">
            <Navbar />

            <main className="flex-1">
                <Outlet />
            </main>

            {/* ============================================================ */}
            {/* FOOTER                                                       */}
            {/* ============================================================ */}
            <footer className="border-t border-slate-200 bg-white">
                <div className="mx-auto max-w-6xl px-4 py-12">
                    <div className="grid gap-10 md:grid-cols-4">
                        {/* Thương hiệu */}
                        <div className="md:col-span-2">
                            <div className="flex items-center gap-2">
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-fuchsia-600 text-sm font-bold text-white">
                                    CH
                                </div>
                                <span className="text-lg font-bold text-slate-900">ClassHub</span>
                            </div>
                            <p className="mt-3 max-w-sm text-sm text-slate-500">
                                Nền tảng quản lý lớp học trực tuyến giúp giảng viên và sinh viên kết
                                nối, học tập và theo dõi tiến độ một cách hiệu quả.
                            </p>
                        </div>

                        {/* Khám phá */}
                        <div>
                            <h4 className="text-sm font-semibold text-slate-900">Khám phá</h4>
                            <ul className="mt-3 space-y-2 text-sm text-slate-500">
                                <li>
                                    <Link to="/" className="transition hover:text-indigo-600">
                                        Trang chủ
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        to="/courses"
                                        className="transition hover:text-indigo-600"
                                    >
                                        Khóa học
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        to="/login"
                                        className="transition hover:text-indigo-600"
                                    >
                                        Đăng nhập
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        {/* Hỗ trợ */}
                        <div>
                            <h4 className="text-sm font-semibold text-slate-900">Hỗ trợ</h4>
                            <ul className="mt-3 space-y-2 text-sm text-slate-500">
                                <li>Email: support@classhub.edu.vn</li>
                                <li>Hotline: 1900 0000</li>
                                <li>Giờ làm việc: 7:30 – 17:00</li>
                            </ul>
                        </div>
                    </div>

                    <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row">
                        <span>
                            © {new Date().getFullYear()} ClassHub. Nền tảng học tập trực tuyến
                            dành cho nhà trường.
                        </span>
                        <span className="flex items-center gap-4">
                            <a href="#" className="transition hover:text-indigo-600">
                                Điều khoản
                            </a>
                            <a href="#" className="transition hover:text-indigo-600">
                                Quyền riêng tư
                            </a>
                        </span>
                    </div>
                </div>
            </footer>

            {/* ============================================================ */}
            {/* BACK TO TOP                                                  */}
            {/* ============================================================ */}
            <button
                type="button"
                aria-label="Lên đầu trang"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className={`fixed bottom-6 right-6 z-50 flex h-11 w-11 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 transition-all duration-300 hover:bg-indigo-500 ${showTop
                    ? "translate-y-0 opacity-100"
                    : "pointer-events-none translate-y-4 opacity-0"
                    }`}
            >
                ↑
            </button>
        </div>
    );
};

export default MainLayout;