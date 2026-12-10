import crypto from "crypto";

// Bỏ các ký tự dễ nhầm (0/O, 1/l/I) để người dùng chép mật khẩu không sai
const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";

export const generateTempPassword = (length = 10) =>
    Array.from({ length }, () => CHARS[crypto.randomInt(CHARS.length)]).join("");