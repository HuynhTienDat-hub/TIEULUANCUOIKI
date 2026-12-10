import { useAuth } from "../hooks/useAuth";
import { roleLabel } from "../components/Navbar";

const DashboardPlaceholder = () => {
    const { user } = useAuth();

    return (
        <div className="mx-auto max-w-6xl px-4 py-10">
            <h1 className="text-2xl font-bold">Xin chào, {user.fullName}</h1>
            <p className="mt-2 text-slate-600">
                Vai trò của bạn: <strong>{roleLabel[user.role]}</strong>. Dashboard sẽ được xây dựng ở các bước sau.
            </p>
        </div>
    );
};

export default DashboardPlaceholder;