export const formatDateTime = (value) =>
    value
        ? new Date(value).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" })
        : "";

export const toLocalInput = (value) => {
    const d = new Date(value);
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// "5 phút trước", "2 giờ trước"... `now` là thời điểm hiện tại (ms), truyền từ bên ngoài
export const timeAgo = (value, now) => {
    const diff = Math.max(0, Math.floor((now - new Date(value).getTime()) / 1000));
    if (diff < 60) return "Vừa xong";
    if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
    if (diff < 7 * 86400) return `${Math.floor(diff / 86400)} ngày trước`;
    return formatDateTime(value);
};