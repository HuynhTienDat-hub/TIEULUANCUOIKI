export const notFound = (req, res, next) => {
    res.status(404);
    next(new Error(`Không tìm thấy đường dẫn: ${req.originalUrl}`));
};

export const errorHandler = (err, req, res, next) => {
    let statusCode =
        err.statusCode || (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500);
    let message = err.message || "Lỗi máy chủ";

    if (err.name === "MulterError") {
        statusCode = 400;
        if (err.code === "LIMIT_FILE_SIZE") message = "File vượt quá dung lượng cho phép";
        else if (err.code === "LIMIT_UNEXPECTED_FILE") message = "Tên trường file không đúng";
    } else if (err.name === "ValidationError" && err.errors) {
        statusCode = 400;
        message = Object.values(err.errors)[0].message;
    } else if (err.name === "CastError") {
        statusCode = 400;
        message = "Dữ liệu không hợp lệ";
    } else if (err.code === 11000) {
        statusCode = 400;
        message = "Dữ liệu đã tồn tại";
    }

    res.status(statusCode).json({
        success: false,
        message,
        stack: process.env.NODE_ENV === "production" ? undefined : err.stack,
    });
};