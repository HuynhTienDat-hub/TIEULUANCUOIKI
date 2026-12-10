import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import { useAuth } from "../../hooks/useAuth";
import { useDebounce } from "../../hooks/useDebounce";
import { formatDateTime } from "../../utils/format";
import { roleLabel } from "../../components/Navbar";
import Pagination from "../../components/Pagination";
import CreateUserForm from "../../components/CreateUserForm";
import CredentialsNotice from "../../components/CredentialsNotice";
import Avatar from "../../components/Avatar";
import EditUserForm from "../../components/EditUserForm";
import Spinner from "../../components/Spinner";
import Alert from "../../components/Alert";

const UserManagement = () => {
    const { user: me } = useAuth();
    const [search, setSearch] = useState("");
    const [role, setRole] = useState("");
    const [page, setPage] = useState(1);
    const debouncedSearch = useDebounce(search.trim());

    const [users, setUsers] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);
    const [showCreate, setShowCreate] = useState(false);
    const [credentials, setCredentials] = useState(null);
    const [editingUser, setEditingUser] = useState(null);

    useEffect(() => {
        let ignore = false;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLoading(true);

        api
            .get("/users", {
                params: { search: debouncedSearch || undefined, role: role || undefined, page, limit: 10 },
            })
            .then((res) => {
                if (ignore) return;
                setUsers(res.data.data);
                setPagination(res.data.pagination);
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
    }, [debouncedSearch, role, page, reloadKey]);

    const replaceUser = (updated) =>
        setUsers((prev) => prev.map((u) => (u._id === updated._id ? { ...u, ...updated } : u)));

    const toggleStatus = async (u) => {
        const next = !u.isActive;
        if (!window.confirm(`${next ? "Mở khóa" : "Khóa"} tài khoản ${u.email}?`)) return;

        setError("");
        try {
            const { data } = await api.patch(`/users/${u._id}/status`, { isActive: next });
            replaceUser(data.data);
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    const changeRole = async (u, newRole, selectEl) => {
        if (newRole === u.role) return;
        if (!window.confirm(`Đổi vai trò của ${u.email} thành "${roleLabel[newRole]}"?`)) {
            selectEl.value = u.role; // hoàn lại lựa chọn cũ
            return;
        }

        setError("");
        try {
            const { data } = await api.patch(`/users/${u._id}/role`, { role: newRole });
            replaceUser(data.data);
        } catch (err) {
            selectEl.value = u.role;
            setError(getErrorMessage(err));
        }
    };

    const removeUser = async (u) => {
        const ok = window.confirm(
            `Xóa tài khoản ${u.email}?\nNếu là sinh viên, toàn bộ ghi danh và bài nộp của họ cũng bị xóa. Không thể hoàn tác.\nNếu chỉ muốn ngăn đăng nhập, hãy dùng chức năng Khóa.`
        );
        if (!ok) return;

        setError("");
        try {
            await api.delete(`/users/${u._id}`);
            setReloadKey((k) => k + 1);
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    const createUser = async (payload) => {
        const { data } = await api.post("/users", payload);
        setCredentials({
            email: data.data.email,
            fullName: data.data.fullName,
            tempPassword: data.tempPassword,
        });
        setShowCreate(false);
        setPage(1);
        setReloadKey((k) => k + 1);
    };

    const resetPassword = async (u) => {
        const ok = window.confirm(
            `Đặt lại mật khẩu cho ${u.email}?\nMật khẩu cũ không dùng được nữa và người dùng bị đăng xuất khỏi mọi thiết bị.`
        );
        if (!ok) return;

        setError("");
        try {
            const { data } = await api.post(`/users/${u._id}/reset-password`);
            setCredentials({ email: u.email, fullName: u.fullName, tempPassword: data.tempPassword });
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    const saveUserInfo = async (payload) => {
        const { data } = await api.patch(`/users/${editingUser._id}/info`, payload);
        replaceUser(data.data);
        setEditingUser(null);
    };

    return (
        <div>
            <h1 className="text-2xl font-bold">Quản lý người dùng</h1>
            <p className="mb-6 text-slate-500">
                Cấp tài khoản, đổi vai trò, khóa, đặt lại mật khẩu và xóa
            </p>

            <div className="mb-4 space-y-4">
                <CredentialsNotice
                    key={credentials?.tempPassword}
                    credentials={credentials}
                    onClose={() => setCredentials(null)}
                />
                {editingUser && (
                    <EditUserForm
                        key={editingUser._id}
                        user={editingUser}
                        onSubmit={saveUserInfo}
                        onCancel={() => setEditingUser(null)}
                    />
                )}
                {showCreate ? (
                    <CreateUserForm onSubmit={createUser} onCancel={() => setShowCreate(false)} />
                ) : (
                    <div className="flex flex-wrap gap-3">
                        <button
                            onClick={() => setShowCreate(true)}
                            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                        >
                            + Cấp tài khoản
                        </button>
                        <Link
                            to="/admin/users/import"
                            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                        >
                            Nhập từ file CSV
                        </Link>
                    </div>
                )}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
                <input
                    type="search"
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        setPage(1);
                    }}
                    placeholder="Tìm theo tên hoặc email..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <select
                    value={role}
                    onChange={(e) => {
                        setRole(e.target.value);
                        setPage(1);
                    }}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 sm:w-48"
                >
                    <option value="">Tất cả vai trò</option>
                    <option value="student">Sinh viên</option>
                    <option value="teacher">Giảng viên</option>
                    <option value="admin">Quản trị viên</option>
                </select>
            </div>

            <div className="mt-4">
                <Alert type="error">{error}</Alert>
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <Spinner />
                </div>
            ) : users.length === 0 ? (
                <p className="py-16 text-center text-slate-500">Không tìm thấy người dùng nào.</p>
            ) : (
                <>
                    <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
                        <table className="w-full min-w-208 text-left text-sm">
                            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Người dùng</th>
                                    <th className="px-4 py-3 font-medium">Vai trò</th>
                                    <th className="px-4 py-3 font-medium">Trạng thái</th>
                                    <th className="px-4 py-3 font-medium">Ngày tạo</th>
                                    <th className="px-4 py-3 font-medium">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {users.map((u) => {
                                    const isSelf = u._id === me.id;
                                    return (
                                        <tr key={u._id}>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    <Avatar name={u.fullName} src={u.avatar} size="md" />
                                                    <div>
                                                        <p className="font-medium text-slate-900">
                                                            {u.fullName}
                                                            {isSelf && <span className="ml-2 text-xs text-slate-400">(bạn)</span>}
                                                        </p>
                                                        <p className="text-xs text-slate-500">
                                                            {u.userCode ? `${u.userCode} · ` : ""}
                                                            {u.email}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <select
                                                    defaultValue={u.role}
                                                    key={u.role}
                                                    disabled={isSelf}
                                                    onChange={(e) => changeRole(u, e.target.value, e.target)}
                                                    className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm disabled:opacity-50"
                                                >
                                                    <option value="student">Sinh viên</option>
                                                    <option value="teacher">Giảng viên</option>
                                                    <option value="admin">Quản trị viên</option>
                                                </select>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${u.isActive ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
                                                        }`}
                                                >
                                                    {u.isActive ? "Hoạt động" : "Bị khóa"}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-slate-600">{formatDateTime(u.createdAt)}</td>
                                            <td className="px-4 py-3">
                                                <div className="flex gap-3">
                                                    <button
                                                        onClick={() => setEditingUser(u)}
                                                        className="font-medium text-indigo-600 hover:underline"
                                                    >
                                                        Sửa
                                                    </button>
                                                    <button
                                                        onClick={() => toggleStatus(u)}
                                                        disabled={isSelf}
                                                        className="font-medium text-indigo-600 hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        {u.isActive ? "Khóa" : "Mở khóa"}
                                                    </button>
                                                    <button
                                                        onClick={() => resetPassword(u)}
                                                        disabled={isSelf}
                                                        className="font-medium text-indigo-600 hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        Đặt lại MK
                                                    </button>
                                                    <button
                                                        onClick={() => removeUser(u)}
                                                        disabled={isSelf}
                                                        className="font-medium text-red-600 hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        Xóa
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    <Pagination page={pagination?.page} totalPages={pagination?.totalPages} onChange={setPage} />
                </>
            )}
        </div>
    );
};

export default UserManagement;