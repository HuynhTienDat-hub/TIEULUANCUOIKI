import axios from "axios";

const api = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api`,
});

// Tự động gắn token vào mọi request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Token hết hạn hoặc tài khoản bị khóa: đăng xuất
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const message = error.response?.data?.message || "";
        const hasToken = !!localStorage.getItem("token");

        if (hasToken && (status === 401 || (status === 403 && message.includes("khóa")))) {
            localStorage.removeItem("token");
            window.dispatchEvent(new Event("auth:logout"));
        }
        return Promise.reject(error);
    }
);

export const getErrorMessage = (error) =>
    error.response?.data?.message || "Không thể kết nối máy chủ";

export default api;