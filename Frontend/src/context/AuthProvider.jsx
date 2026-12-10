import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../api/axios";
import { AuthContext } from "./AuthContext";

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const clearAuth = useCallback(() => {
        localStorage.removeItem("token");
        setUser(null);
    }, []);

    // Khi mở web: nếu có token thì lấy lại thông tin người dùng
    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setLoading(false);
            return;
        }
        api
            .get("/auth/me")
            .then((res) => setUser(res.data.user))
            .catch(() => localStorage.removeItem("token"))
            .finally(() => setLoading(false));
    }, []);

    // Axios báo token không còn hợp lệ
    useEffect(() => {
        window.addEventListener("auth:logout", clearAuth);
        return () => window.removeEventListener("auth:logout", clearAuth);
    }, [clearAuth]);

    const login = useCallback(async (email, password) => {
        const { data } = await api.post("/auth/login", { email, password });
        localStorage.setItem("token", data.token);
        setUser(data.user);
        return data.user;
    }, []);

    const changePassword = useCallback(async (currentPassword, newPassword) => {
        const { data } = await api.patch("/auth/change-password", { currentPassword, newPassword });
        localStorage.setItem("token", data.token);
        setUser(data.user);
        return data.user;
    }, []);

    const value = useMemo(
        () => ({ user, loading, login, changePassword, updateUser: setUser, logout: clearAuth }),
        [user, loading, login, changePassword, clearAuth]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};