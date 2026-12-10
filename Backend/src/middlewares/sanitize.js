export const rejectObjectQuery = (req, res, next) => {
    for (const value of Object.values(req.query)) {
        if (typeof value !== "string") {
            return res.status(400).json({ success: false, message: "Tham số truy vấn không hợp lệ" });
        }
    }
    next();
};