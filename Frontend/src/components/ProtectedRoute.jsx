import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Spinner from "./Spinner";

const ProtectedRoute = ({ roles }) => {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="flex justify-center py-24">
                <Spinner />
            </div>
        );
    }

    if (!user) return <Navigate to="/login" state={{ from: location }} replace />;

    if (user.mustChangePassword && location.pathname !== "/change-password") {
        return <Navigate to="/change-password" replace />;
    }

    if (roles && !roles.includes(user.role)) {
        return <Navigate to={`/${user.role}`} replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;