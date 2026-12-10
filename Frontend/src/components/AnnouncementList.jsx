import { useState } from "react";
import { formatDateTime } from "../utils/format";

const AnnouncementList = ({ announcements }) => {
    const [showAll, setShowAll] = useState(false);
    if (!announcements.length) return null;

    const visible = showAll ? announcements : announcements.slice(0, 3);

    return (
        <section className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/50 p-5">
            <h2 className="font-semibold text-slate-900">Thông báo của lớp</h2>

            <ul className="mt-3 space-y-3">
                {visible.map((a) => (
                    <li key={a._id} className="rounded-xl bg-white p-4 shadow-sm">
                        <div className="flex flex-wrap items-center gap-2">
                            <p className="font-medium text-slate-900">{a.title}</p>
                            {a.pinned && (
                                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                                    Đã ghim
                                </span>
                            )}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                            {a.author?.fullName} · {formatDateTime(a.createdAt)}
                        </p>
                        <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{a.content}</p>
                    </li>
                ))}
            </ul>

            {announcements.length > 3 && (
                <button
                    onClick={() => setShowAll(!showAll)}
                    className="mt-3 text-sm font-medium text-indigo-600 hover:underline"
                >
                    {showAll ? "Thu gọn" : `Xem tất cả (${announcements.length})`}
                </button>
            )}
        </section>
    );
};

export default AnnouncementList;