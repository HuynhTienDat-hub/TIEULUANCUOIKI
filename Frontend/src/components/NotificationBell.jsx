import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { timeAgo } from "../utils/format";

const POLL_INTERVAL = 60 * 1000;

const NotificationBell = () => {
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const [items, setItems] = useState([]);
    const [unread, setUnread] = useState(0);
    const [now, setNow] = useState(() => Date.now());

    const load = useCallback(async () => {
        try {
            const { data } = await api.get("/notifications", { params: { limit: 15 } });
            setItems(data.data);
            setUnread(data.unreadCount);
            setNow(Date.now());
        } catch {
            // lỗi mạng tạm thời: bỏ qua, lần sau thử lại
        }
    }, []);

    // Tải khi hiển thị và cập nhật định kỳ
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        load();
        const timer = setInterval(load, POLL_INTERVAL);
        return () => clearInterval(timer);
    }, [load]);

    const toggle = () => {
        if (!open) load();
        setOpen(!open);
    };

    const openItem = (n) => {
        setOpen(false);
        if (!n.read) {
            setItems((prev) => prev.map((i) => (i._id === n._id ? { ...i, read: true } : i)));
            setUnread((u) => Math.max(u - 1, 0));
            api.patch(`/notifications/${n._id}/read`).catch(() => { });
        }
        if (n.link) navigate(n.link);
    };

    const markAll = async () => {
        try {
            await api.patch("/notifications/read-all");
            setItems((prev) => prev.map((i) => ({ ...i, read: true })));
            setUnread(0);
        } catch {
            // bỏ qua
        }
    };

    return (
        <div className="relative">
            <button
                onClick={toggle}
                className="relative rounded-full p-2 text-slate-600 hover:bg-slate-100"
                aria-label="Thông báo"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="h-5 w-5"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0"
                    />
                </svg>
                {unread > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                        {unread > 9 ? "9+" : unread}
                    </span>
                )}
            </button>

            {open && (
                <>
                    {/* Lớp phủ để bấm ra ngoài thì đóng */}
                    <button
                        className="fixed inset-0 z-10 cursor-default"
                        onClick={() => setOpen(false)}
                        aria-label="Đóng thông báo"
                    />
                    <div className="absolute right-0 z-20 mt-2 w-80 max-w-[90vw] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                            <span className="font-semibold text-slate-900">Thông báo</span>
                            {unread > 0 && (
                                <button onClick={markAll} className="text-xs font-medium text-indigo-600 hover:underline">
                                    Đánh dấu đã đọc tất cả
                                </button>
                            )}
                        </div>

                        {items.length === 0 ? (
                            <p className="px-4 py-8 text-center text-sm text-slate-500">Chưa có thông báo nào.</p>
                        ) : (
                            <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
                                {items.map((n) => (
                                    <li key={n._id}>
                                        <button
                                            onClick={() => openItem(n)}
                                            className={`block w-full px-4 py-3 text-left hover:bg-slate-50 ${n.read ? "" : "bg-indigo-50/60"
                                                }`}
                                        >
                                            <p className={`text-sm ${n.read ? "text-slate-700" : "font-semibold text-slate-900"}`}>
                                                {n.title}
                                            </p>
                                            {n.message && <p className="mt-0.5 text-xs text-slate-500">{n.message}</p>}
                                            <p className="mt-1 text-xs text-slate-400">{timeAgo(n.createdAt, now)}</p>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

export default NotificationBell;