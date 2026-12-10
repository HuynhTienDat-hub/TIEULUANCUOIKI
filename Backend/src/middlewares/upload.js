import multer from "multer";
import path from "path";
import crypto from "crypto";

const MB = 1024 * 1024;

// allowed: { mimetype: đuôi file }
const createUploader = ({ folder, allowed, maxSize }) =>
    multer({
        storage: multer.diskStorage({
            destination: (req, file, cb) => cb(null, path.resolve("uploads", folder)),
            filename: (req, file, cb) => {
                const name = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}`;
                cb(null, name + allowed[file.mimetype]);
            },
        }),
        limits: { fileSize: maxSize, files: 1 },
        fileFilter: (req, file, cb) => {
            if (!allowed[file.mimetype]) {
                const err = new Error(
                    `Định dạng file không được hỗ trợ. Chỉ chấp nhận: ${[...new Set(Object.values(allowed))].join(", ")}`
                );
                err.statusCode = 400;
                return cb(err);
            }
            cb(null, true);
        },
    });

export const uploadThumbnail = createUploader({
    folder: "avatars",
    allowed: { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" },
    maxSize: 2 * MB,
}).single("thumbnail");

export const uploadDocument = createUploader({
    folder: "documents",
    allowed: { "application/pdf": ".pdf" },
    maxSize: 10 * MB,
}).single("document");

export const uploadSubmissionFile = createUploader({
    folder: "submissions",
    allowed: {
        "application/pdf": ".pdf",
        "application/msword": ".doc",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
        "application/zip": ".zip",
        "application/x-zip-compressed": ".zip",
        "text/plain": ".txt",
        "image/jpeg": ".jpg",
        "image/png": ".png",
    },
    maxSize: 10 * MB,
}).single("file");

export const uploadAvatar = createUploader({
    folder: "avatars",
    allowed: { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" },
    maxSize: 2 * MB,
}).single("avatar");