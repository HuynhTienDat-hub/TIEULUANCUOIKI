import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../hooks/useAuth";
import CourseCard from "../components/CourseCard";
import Spinner from "../components/Spinner";

/* ------------------------------------------------------------------ */
/*  Dữ liệu tĩnh trình bày                                             */
/* ------------------------------------------------------------------ */

const features = [
    {
        icon: "📚",
        title: "Khóa học đa dạng",
        description:
            "Tìm kiếm, lọc theo danh mục và ghi danh vào các khóa học phù hợp chỉ với vài thao tác.",
    },
    {
        icon: "🎬",
        title: "Bài học trực quan",
        description:
            "Học qua video, nội dung bài giảng và tài liệu PDF ngay trong một trang học tập.",
    },
    {
        icon: "📝",
        title: "Bài tập và chấm điểm",
        description:
            "Nộp bài bằng văn bản hoặc file, nhận điểm và nhận xét trực tiếp từ giảng viên.",
    },
    {
        icon: "📈",
        title: "Theo dõi tiến độ",
        description:
            "Đánh dấu bài học đã hoàn thành và xem tiến độ từng khóa học một cách rõ ràng.",
    },
    {
        icon: "👩‍🏫",
        title: "Công cụ cho giảng viên",
        description:
            "Tạo khóa học, đăng tài liệu, giao bài tập và quản lý sinh viên trong cùng một nơi.",
    },
    {
        icon: "🔒",
        title: "An toàn và phân quyền",
        description:
            "Mỗi vai trò chỉ truy cập đúng dữ liệu của mình. Bài nộp chỉ người nộp và giảng viên xem được.",
    },
];

const roles = [
    {
        name: "Sinh viên",
        icon: "🎓",
        accent: "from-blue-500 to-indigo-500",
        points: [
            "Ghi danh và học khóa học",
            "Nộp bài tập, xem điểm và nhận xét",
            "Theo dõi tiến độ học tập",
        ],
    },
    {
        name: "Giảng viên",
        icon: "🧑‍🏫",
        accent: "from-emerald-500 to-teal-500",
        points: [
            "Tạo khóa học, bài học, tài liệu",
            "Giao bài tập, xem bài nộp",
            "Chấm điểm và nhận xét",
        ],
    },
    {
        name: "Quản trị viên",
        icon: "🛡️",
        accent: "from-amber-500 to-orange-500",
        points: [
            "Quản lý người dùng và danh mục",
            "Kiểm duyệt tất cả khóa học",
            "Xem thống kê hệ thống",
        ],
    },
];

const stats = [
    { value: "12.000+", label: "Học viên đang học" },
    { value: "350+", label: "Khóa học chất lượng" },
    { value: "95%", label: "Tỷ lệ hài lòng" },
];

const partners = ["FPT Edu", "VNU", "HUST", "UEH", "RMIT", "VinUni"];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

const Home = () => {
    const { user } = useAuth();
    const [courses, setCourses] = useState([]);
    const [loadingCourses, setLoadingCourses] = useState(true);

    useEffect(() => {
        let ignore = false;
        api
            .get("/courses", { params: { limit: 3 } })
            .then((res) => {
                if (!ignore) setCourses(res.data.data);
            })
            .catch(() => { })
            .finally(() => {
                if (!ignore) setLoadingCourses(false);
            });
        return () => {
            ignore = true;
        };
    }, []);

    return (
        // Lưu ý: KHÔNG dùng bg-slate-50 ở đây nữa vì MainLayout đã set nền.
        <div className="text-slate-900 antialiased">
            {/* ============================================================ */}
            {/* HERO                                                          */}
            {/* ============================================================ */}
            <section className="relative overflow-hidden bg-slate-950 text-white">
                <div className="pointer-events-none absolute inset-0">
                    <div className="absolute -top-40 -left-32 h-[32rem] w-[32rem] rounded-full bg-indigo-600/40 blur-3xl" />
                    <div className="absolute -bottom-40 -right-32 h-[32rem] w-[32rem] rounded-full bg-fuchsia-600/30 blur-3xl" />
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.15),transparent_60%)]" />
                </div>

                <div className="relative mx-auto max-w-6xl px-4 pt-16 pb-20 sm:pt-24 sm:pb-28">
                    <div className="grid items-center gap-12 lg:grid-cols-2">
                        <div className="animate-fade-in-up text-center lg:text-left">
                            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-indigo-200 backdrop-blur">
                                <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                Nền tảng học tập số 1 cho lớp học hiện đại
                            </span>

                            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
                                Học tập trực tuyến{" "}
                                <span className="bg-gradient-to-r from-indigo-400 via-fuchsia-400 to-sky-400 bg-clip-text text-transparent">
                                    cùng ClassHub
                                </span>
                            </h1>

                            <p className="mx-auto mt-5 max-w-2xl text-base text-slate-300 sm:text-lg lg:mx-0">
                                Nền tảng quản lý lớp học: giảng viên tạo khóa học, giao bài và chấm
                                điểm; sinh viên học tập, nộp bài và theo dõi tiến trình — tất cả trong
                                một nơi.
                            </p>

                            <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
                                {user ? (
                                    <Link
                                        to={`/${user.role}`}
                                        className="group inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-indigo-700 shadow-lg shadow-indigo-900/30 transition hover:bg-indigo-50 hover:shadow-indigo-900/50"
                                    >
                                        Vào bảng điều khiển
                                        <span className="transition group-hover:translate-x-1">→</span>
                                    </Link>
                                ) : (
                                    <Link
                                        to="/login"
                                        className="group inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-indigo-700 shadow-lg shadow-indigo-900/30 transition hover:bg-indigo-50 hover:shadow-indigo-900/50"
                                    >
                                        Đăng nhập
                                        <span className="transition group-hover:translate-x-1">→</span>
                                    </Link>
                                )}
                                <Link
                                    to="/courses"
                                    className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 py-3 font-semibold text-white backdrop-blur transition hover:bg-white/10"
                                >
                                    Xem khóa học
                                </Link>
                            </div>

                            <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-6 text-center lg:text-left">
                                {stats.map((s) => (
                                    <div key={s.label}>
                                        <dt className="text-2xl font-bold text-white sm:text-3xl">
                                            {s.value}
                                        </dt>
                                        <dd className="mt-1 text-xs text-slate-400 sm:text-sm">
                                            {s.label}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </div>

                        <div className="relative mx-auto w-full max-w-md animate-fade-in-up [animation-delay:150ms] lg:ml-auto">
                            <div className="rounded-2xl border border-white/10 bg-white/5 p-3 shadow-2xl shadow-black/40 backdrop-blur">
                                <div className="rounded-xl bg-slate-900 p-4">
                                    <div className="flex items-center gap-1.5 pb-3">
                                        <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                                        <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                                        <span className="ml-3 truncate text-[10px] text-slate-500">
                                            classhub.edu.vn/dashboard
                                        </span>
                                    </div>

                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <div className="h-2.5 w-24 rounded bg-indigo-400/70" />
                                            <div className="h-6 w-6 rounded-full bg-slate-700" />
                                        </div>
                                        <div className="grid grid-cols-3 gap-2">
                                            {[0, 1, 2].map((i) => (
                                                <div
                                                    key={i}
                                                    className="rounded-lg bg-slate-800/80 p-2"
                                                >
                                                    <div className="h-10 rounded bg-gradient-to-br from-indigo-500/40 to-fuchsia-500/30" />
                                                    <div className="mt-2 h-1.5 w-full rounded bg-slate-700" />
                                                    <div className="mt-1 h-1.5 w-2/3 rounded bg-slate-700/60" />
                                                </div>
                                            ))}
                                        </div>
                                        <div className="rounded-lg bg-slate-800/80 p-3">
                                            <div className="flex items-center justify-between">
                                                <div className="h-2 w-20 rounded bg-slate-600" />
                                                <div className="h-2 w-10 rounded bg-emerald-500/70" />
                                            </div>
                                            <div className="mt-2 h-1.5 w-full rounded-full bg-slate-700">
                                                <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-indigo-400 to-fuchsia-400" />
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <div className="h-8 flex-1 rounded-lg bg-indigo-500/80" />
                                            <div className="h-8 flex-1 rounded-lg bg-slate-700" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="absolute -bottom-5 -left-5 hidden rounded-xl border border-white/10 bg-slate-900/90 px-3 py-2 text-xs shadow-xl backdrop-blur sm:block">
                                🎯 <span className="font-semibold text-emerald-400">+120</span> bài nộp
                                hôm nay
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ============================================================ */}
            {/* ĐỐI TÁC / TRUST                                              */}
            {/* ============================================================ */}
            <section className="border-b border-slate-200 bg-white">
                <div className="mx-auto max-w-6xl px-4 py-8">
                    <p className="text-center text-xs font-semibold uppercase tracking-widest text-slate-400">
                        Được tin dùng bởi các trường & tổ chức giáo dục
                    </p>
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
                        {partners.map((p) => (
                            <span
                                key={p}
                                className="text-lg font-semibold text-slate-400 transition hover:text-indigo-500"
                            >
                                {p}
                            </span>
                        ))}
                    </div>
                </div>
            </section>

            {/* ============================================================ */}
            {/* TÍNH NĂNG                                                     */}
            {/* ============================================================ */}
            <section className="mx-auto max-w-6xl px-4 py-20">
                <div className="mx-auto max-w-2xl text-center">
                    <span className="text-sm font-semibold uppercase tracking-widest text-indigo-600">
                        Tính năng
                    </span>
                    <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
                        Mọi thứ bạn cần cho một lớp học
                    </h2>
                    <p className="mt-3 text-slate-500">
                        Từ bài giảng đến chấm điểm, ClassHub gom toàn bộ quy trình dạy và học vào một
                        nền tảng duy nhất.
                    </p>
                </div>

                <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {features.map((f, i) => (
                        <div
                            key={f.title}
                            className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100"
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-50 to-fuchsia-50 text-2xl transition group-hover:scale-110">
                                    {f.icon}
                                </div>
                                <span className="text-xs font-bold text-slate-200 transition group-hover:text-indigo-200">
                                    0{i + 1}
                                </span>
                            </div>
                            <h3 className="mt-4 font-semibold text-slate-900">{f.title}</h3>
                            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                                {f.description}
                            </p>
                            <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-indigo-500 to-fuchsia-500 opacity-0 transition group-hover:opacity-100" />
                        </div>
                    ))}
                </div>
            </section>

            {/* ============================================================ */}
            {/* DÀNH CHO AI                                                   */}
            {/* ============================================================ */}
            <section className="bg-white py-20">
                <div className="mx-auto max-w-6xl px-4">
                    <div className="mx-auto max-w-2xl text-center">
                        <span className="text-sm font-semibold uppercase tracking-widest text-indigo-600">
                            Vai trò
                        </span>
                        <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
                            Dành cho mọi người trong lớp học
                        </h2>
                        <p className="mt-3 text-slate-500">
                            Mỗi vai trò có một không gian làm việc riêng, được thiết kế tối ưu cho
                            công việc của mình.
                        </p>
                    </div>

                    <div className="mt-12 grid gap-6 md:grid-cols-3">
                        {roles.map((r) => (
                            <div
                                key={r.name}
                                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-6 transition hover:border-transparent hover:shadow-xl"
                            >
                                <div
                                    className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${r.accent}`}
                                />
                                <div className="flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-xl shadow-sm">
                                        {r.icon}
                                    </div>
                                    <h3 className="text-lg font-semibold text-slate-900">{r.name}</h3>
                                </div>
                                <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                                    {r.points.map((p) => (
                                        <li key={p} className="flex gap-2">
                                            <span className="mt-0.5 text-emerald-500">✓</span>
                                            <span>{p}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ============================================================ */}
            {/* KHÓA HỌC MỚI                                                 */}
            {/* ============================================================ */}
            {(loadingCourses || courses.length > 0) && (
                <section className="mx-auto max-w-6xl px-4 py-20">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <span className="text-sm font-semibold uppercase tracking-widest text-indigo-600">
                                Khóa học
                            </span>
                            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">Khóa học mới</h2>
                            <p className="mt-2 text-slate-500">
                                Những khóa học vừa được giảng viên cập nhật.
                            </p>
                        </div>
                        <Link
                            to="/courses"
                            className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
                        >
                            Xem tất cả
                            <span>→</span>
                        </Link>
                    </div>

                    {loadingCourses ? (
                        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {[0, 1, 2].map((i) => (
                                <div
                                    key={i}
                                    className="animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
                                >
                                    <div className="h-40 rounded-xl bg-slate-200" />
                                    <div className="mt-4 h-4 w-3/4 rounded bg-slate-200" />
                                    <div className="mt-2 h-3 w-1/2 rounded bg-slate-200" />
                                    <div className="mt-4 flex gap-2">
                                        <div className="h-8 flex-1 rounded-lg bg-slate-200" />
                                        <div className="h-8 w-16 rounded-lg bg-slate-200" />
                                    </div>
                                </div>
                            ))}
                            <div className="col-span-full flex justify-center pt-2 text-slate-400">
                                <Spinner />
                            </div>
                        </div>
                    ) : (
                        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {courses.map((course) => (
                                <CourseCard key={course._id} course={course} />
                            ))}
                        </div>
                    )}
                </section>
            )}

            {/* ============================================================ */}
            {/* CTA CUỐI                                                     */}
            {/* ============================================================ */}
            {!user && (
                <section className="mx-auto max-w-6xl px-4 pb-20">
                    <div className="relative overflow-hidden rounded-3xl bg-slate-900 px-6 py-14 text-center text-white sm:px-12">
                        <div className="pointer-events-none absolute inset-0">
                            <div className="absolute -top-24 left-1/3 h-72 w-72 rounded-full bg-indigo-600/40 blur-3xl" />
                            <div className="absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-fuchsia-600/30 blur-3xl" />
                        </div>

                        <div className="relative">
                            <h2 className="text-2xl font-bold sm:text-3xl">
                                Bạn đã có tài khoản ClassHub?
                            </h2>
                            <p className="mx-auto mt-3 max-w-xl text-slate-300">
                                Tài khoản do nhà trường cấp. Đăng nhập bằng email{" "}
                                <span className="font-semibold text-indigo-300">
                                    @classhub.edu.vn
                                </span>{" "}
                                để vào lớp học của bạn.
                            </p>

                            <form
                                onSubmit={(e) => e.preventDefault()}
                                className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row"
                            >
                                <input
                                    type="email"
                                    placeholder="email@classhub.edu.vn"
                                    className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder-slate-400 outline-none backdrop-blur transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/40"
                                />
                                <Link
                                    to="/login"
                                    className="whitespace-nowrap rounded-xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
                                >
                                    Đăng nhập ngay
                                </Link>
                            </form>

                            <p className="mt-4 text-xs text-slate-400">
                                Chưa có tài khoản? Liên hệ phòng đào tạo để được cấp.
                            </p>
                        </div>
                    </div>
                </section>
            )}

        </div>
    );
};

export default Home;