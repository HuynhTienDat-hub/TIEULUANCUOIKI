import { parseCsv } from "./csv";
import { EMAIL_DOMAIN } from "../config";

export const MAX_IMPORT_ROWS = 100;

// Bỏ dấu, chữ thường, bỏ ký tự đặc biệt: "Họ tên" -> "hoten"
export const normalize = (value = "") =>
    String(value)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/gi, "d")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");

const HEADER_ALIASES = {
    fullName: ["hoten", "hovaten", "fullname", "name", "ten"],
    email: ["email", "thudientu", "mail"],
    role: ["vaitro", "role", "loai"],
    userCode: ["maso", "usercode", "mssv", "msgv", "masosinhvien", "masogiangvien"],
};

const ROLE_ALIASES = {
    sinhvien: "student",
    student: "student",
    giangvien: "teacher",
    teacher: "teacher",
};

export const parseUserImport = (text) => {
    const table = parseCsv(text);
    if (table.length < 2) {
        return { error: "File cần có dòng tiêu đề và ít nhất một dòng dữ liệu", rows: [] };
    }

    const columnOf = {};
    table[0].forEach((cell, index) => {
        const key = normalize(cell);
        for (const [field, aliases] of Object.entries(HEADER_ALIASES)) {
            if (aliases.includes(key) && !(field in columnOf)) columnOf[field] = index;
        }
    });

    if (!("fullName" in columnOf) || !("email" in columnOf)) {
        return { error: "Thiếu cột bắt buộc: cần có cột Họ tên và cột Email", rows: [] };
    }

    const seenEmails = new Set();
    const seenCodes = new Set();

    const rows = table.slice(1).map((cells, index) => {
        const get = (field) => (field in columnOf ? (cells[columnOf[field]] || "").trim() : "");

        const fullName = get("fullName");
        let email = get("email").toLowerCase();
        if (email && !email.includes("@")) email = `${email}@${EMAIL_DOMAIN}`; // chỉ ghi phần đầu cũng được
        const roleRaw = normalize(get("role"));
        const role = roleRaw ? ROLE_ALIASES[roleRaw] : "student";
        const userCode = get("userCode").toUpperCase();

        let error = "";
        if (fullName.length < 2) error = "Họ tên tối thiểu 2 ký tự";
        else if (!/^\S+@\S+\.\S+$/.test(email)) error = "Email không hợp lệ";
        else if (!email.endsWith(`@${EMAIL_DOMAIN}`)) error = `Email phải có đuôi @${EMAIL_DOMAIN}`;
        else if (!role) error = "Vai trò chỉ được là Sinh viên hoặc Giảng viên";
        else if (userCode && !/^[A-Z0-9._-]{3,20}$/.test(userCode)) error = "Mã số không hợp lệ";
        else if (seenEmails.has(email)) error = "Email bị lặp trong file";
        else if (userCode && seenCodes.has(userCode)) error = "Mã số bị lặp trong file";

        if (!error) {
            seenEmails.add(email);
            if (userCode) seenCodes.add(userCode);
        }

        return { row: index + 1, fullName, email, role: role || get("role"), userCode, error };
    });

    return { error: "", rows };
};