export const EMAIL_DOMAIN = "classhub.edu.vn";

// Đúng tên miền của trường (không chấp nhận tên miền con như a@evil.classhub.edu.vn)
export const isSchoolEmail = (email) =>
    typeof email === "string" && email.toLowerCase().endsWith(`@${EMAIL_DOMAIN}`);