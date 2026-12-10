
import rateLimit from "express-rate-limit";

const MINUTE = 60 * 1000;

const createLimiter = ({ message, ...options }) =>
    rateLimit({
        standardHeaders: "draft-7",
        legacyHeaders: false,
        // Trả về cùng định dạng lỗi với phần còn lại của API, Frontend hiển thị được ngay
        handler: (req, res) => res.status(429).json({ success: false, message }),
        ...options,
    });

// Người chưa đăng nhập (trang công khai): giới hạn theo địa chỉ IP.
// Người đã đăng nhập không tính vào đây vì nhiều sinh viên có thể dùng chung một IP của trường.
export const apiLimiter = createLimiter({
    windowMs: 15 * MINUTE,
    limit: 300,
    skip: (req) => Boolean(req.headers.authorization),
    message: "Bạn gửi yêu cầu quá nhanh. Vui lòng thử lại sau ít phút.",
});

// Chống dò mật khẩu: mỗi email chỉ được sai tối đa 5 lần trong 15 phút (đăng nhập đúng không bị tính)
export const loginAccountLimiter = createLimiter({
    windowMs: 15 * MINUTE,
    limit: 5,
    skipSuccessfulRequests: true,
    keyGenerator: (req) => `login:${String(req.body?.email || "").trim().toLowerCase()}`,
    message: "Đăng nhập sai quá nhiều lần. Vui lòng thử lại sau 15 phút.",
});

// Lớp thứ hai theo IP, đặt rộng vì cả lớp có thể cùng IP và cùng nhập sai mật khẩu tạm thời
export const loginIpLimiter = createLimiter({
    windowMs: 15 * MINUTE,
    limit: 100,
    skipSuccessfulRequests: true,
    message: "Quá nhiều lần đăng nhập thất bại từ địa chỉ này. Vui lòng thử lại sau.",
});

// Chống đoán mật khẩu hiện tại khi đổi mật khẩu bằng token bị lộ
export const passwordChangeLimiter = createLimiter({
    windowMs: 15 * MINUTE,
    limit: 10,
    skipSuccessfulRequests: true,
    message: "Bạn đã thử đổi mật khẩu quá nhiều lần. Vui lòng thử lại sau 15 phút.",
});

const userKey = (req) => `user:${req.user?._id || "anonymous"}`;

// Đăng câu hỏi, trả lời, thông báo, ghi danh...: tối đa 20 lần mỗi phút cho mỗi người
export const contentLimiter = createLimiter({
    windowMs: MINUTE,
    limit: 20,
    keyGenerator: userKey,
    message: "Bạn thao tác quá nhanh. Vui lòng chờ một chút rồi thử lại.",
});

// Tải file lên (tránh làm đầy ổ đĩa): tối đa 15 lần mỗi 10 phút cho mỗi người
export const uploadLimiter = createLimiter({
    windowMs: 10 * MINUTE,
    limit: 15,
    keyGenerator: userKey,
    message: "Bạn tải lên quá nhiều file. Vui lòng thử lại sau ít phút.",
});