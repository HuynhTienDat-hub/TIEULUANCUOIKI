import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../../api/axios";
import { useDebounce } from "../../hooks/useDebounce";
import { AUDIT_ACTION_LABELS, isSensitiveAction } from "../../utils/auditLabels";
import { roleLabel } from "../../components/Navbar";
import Pagination from "../../components/Pagination";
import Spinner from "../../components/Spinner";
import Alert from "../../components/Alert";

const inputClass =
    "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500";

const formatFull = (value) => new Date(value).toLocaleString("vi-VN");

const AuditLogs = () => {
    const [search, setSearch] = useState("");
    const [action, setAction] = useState("");
    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");
    const [page, setPage] = useState(1);
    const debouncedSearch = useDebounce(search.trim());

    const [logs, setLogs] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let ignore = false;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLoading(true);

        api
            .get("/audit-logs", {
                params: {
                    search: debouncedSearch || undefined,
                    action: action || undefined,
                    from: from || undefined,
                    to: to || undefined,
                    page,
                    limit: 20,
                },
            })
            .then((res) => {
                if (ignore) return;
                setLogs(res.data.data);
                setPagination(res.data.pagination);
                setError("");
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
    }, [debouncedSearch, action, from, to, page]);

    const resetPage = (setter) => (e) => {
        setter(e.target.value);
        setPage(1);
    };

    const clearFilters = () => {
        setSearch("");
        setAction("");
        setFrom("");
        setTo("");
        setPage(1);
    };

    return (
        <div>
            <h1 className="text-2xl font-bold">Nhật ký hoạt động</h1>
            <p className="mb-6 text-slate-500">
                Ghi lại các thao tác quan trọng trên hệ thống. Nhật ký chỉ xem, không sửa hoặc xóa được.
            </p>

            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
                <input
                    type="search"
                    value={search}
                    onChange={resetPage(setSearch)}
                    placeholder="Tìm theo email hoặc đối tượng..."
                    className={`${inputClass} lg:col-span-2`}
                />
                <select value={action} onChange={resetPage(setAction)} className={inputClass}>
                    <option value="">Tất cả hành động</option>
                    {Object.entries(AUDIT_ACTION_LABELS).map(([key, label]) => (
                        <option key={key} value={key}>
                            {label}
                        </option>
                    ))}
                </select>
                <input
                    type="date"
                    value={from}
                    max={to || undefined}
                    onChange={resetPage(setFrom)}
                    className={inputClass}
                    aria-label="Từ ngày"
                />
                <input
                    type="date"
                    value={to}
                    min={from || undefined}
                    onChange={resetPage(setTo)}
                    className={inputClass}
                    aria-label="Đến ngày"
                />
            </div>

            <div className="mt-2 text-right">
                <button onClick={clearFilters} className="text-sm font-medium text-indigo-600 hover:underline">
                    Xóa bộ lọc
                </button>
            </div>

            <div className="mt-2">
                <Alert type="error">{error}</Alert>
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <Spinner />
                </div>
            ) : logs.length === 0 ? (
                <p className="py-16 text-center text-slate-500">Không có bản ghi nào.</p>
            ) : (
                <>
                    <p className="mb-2 text-sm text-slate-500">Tổng: {pagination?.total} bản ghi</p>
                    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                        <table className="w-full min-w-264 text-left text-sm">
                            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Thời gian</th>
                                    <th className="px-4 py-3 font-medium">Người thực hiện</th>
                                    <th className="px-4 py-3 font-medium">Hành động</th>
                                    <th className="px-4 py-3 font-medium">Đối tượng</th>
                                    <th className="px-4 py-3 font-medium">Chi tiết</th>
                                    <th className="px-4 py-3 font-medium">IP</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {logs.map((log) => (
                                    <tr key={log._id}>
                                        <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                                            {formatFull(log.createdAt)}
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-slate-900">{log.actorEmail || "(chưa đăng nhập)"}</p>
                                            {log.actorRole && (
                                                <p className="text-xs text-slate-500">{roleLabel[log.actorRole]}</p>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-xs font-medium ${isSensitiveAction(log.action)
                                                    ? "bg-red-50 text-red-700"
                                                    : "bg-slate-100 text-slate-700"
                                                    }`}
                                            >
                                                {AUDIT_ACTION_LABELS[log.action] || log.action}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-slate-700">{log.targetLabel || "—"}</td>
                                        <td className="max-w-xs px-4 py-3 text-slate-600">{log.details || "—"}</td>
                                        <td className="px-4 py-3 text-xs text-slate-500">{log.ip}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <Pagination page={pagination?.page} totalPages={pagination?.totalPages} onChange={setPage} />
                </>
            )}
        </div>
    );
};

export default AuditLogs;