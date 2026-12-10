import Notification from "../models/Notification.js";

export const notifyUsers = async (userIds, { type, title, message = "", link = "" }) => {
    const ids = [...new Set(userIds.map(String))];
    if (ids.length === 0) return;

    try {
        await Notification.insertMany(
            ids.map((user) => ({
                user,
                type,
                title: title.slice(0, 200),
                message: message.slice(0, 300),
                link,
            }))
        );
    } catch (err) {
        console.error("Không tạo được thông báo:", err.message);
    }
};