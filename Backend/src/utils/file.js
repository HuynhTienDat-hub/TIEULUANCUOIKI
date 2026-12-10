import fs from "fs/promises";
import path from "path";
import Submission from "../models/Submission.js";

const UPLOAD_ROOT = path.resolve("uploads");

// "/uploads/<thư mục>/<file>" -> đường dẫn tuyệt đối, null nếu nằm ngoài thư mục uploads
export const resolveUploadPath = (url) => {
    if (!url || !url.startsWith("/uploads/")) return null;
    const full = path.resolve(path.join(".", url));
    return full.startsWith(UPLOAD_ROOT + path.sep) ? full : null;
};

// Xóa file theo URL đã lưu trong database
export const removeUploadedFile = async (url) => {
    const full = resolveUploadPath(url);
    if (!full) return;
    try {
        await fs.unlink(full);
    } catch (err) {
        if (err.code !== "ENOENT") console.error("Không xóa được file:", err.message);
    }
};

// Xóa file vừa được Multer lưu (khi request sau đó bị lỗi)
export const removeReqFile = async (file) => {
    if (!file?.path) return;
    try {
        await fs.unlink(file.path);
    } catch {
        // bỏ qua
    }
};

// Xóa file của các bài nộp khớp điều kiện (dùng trước khi xóa bài nộp)
export const removeSubmissionFiles = async (filter) => {
    const submissions = await Submission.find({ ...filter, fileUrl: { $ne: "" } })
        .select("fileUrl")
        .lean();
    await Promise.all(submissions.map((s) => removeUploadedFile(s.fileUrl)));
};