import { useState } from "react";

const CredentialsNotice = ({ credentials, onClose }) => {
    const [copied, setCopied] = useState(false);
    if (!credentials) return null;

    const text = `Email: ${credentials.email}\nMật khẩu tạm thời: ${credentials.tempPassword}`;

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
        } catch {
            // trình duyệt không cho sao chép, người dùng tự chép tay
        }
    };

    return (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4">
            <p className="font-semibold text-green-800">Thông tin đăng nhập của {credentials.fullName}</p>
            <div className="mt-2 rounded-lg bg-white p-3 font-mono text-sm text-slate-800">
                <p>Email: {credentials.email}</p>
                <p>Mật khẩu tạm thời: {credentials.tempPassword}</p>
            </div>
            <p className="mt-2 text-xs text-green-800">
                Mật khẩu này chỉ hiển thị một lần và không được lưu lại. Hãy chuyển cho người dùng ngay. Họ sẽ
                phải đổi mật khẩu ở lần đăng nhập đầu tiên.
            </p>
            <div className="mt-3 flex gap-3">
                <button
                    onClick={copy}
                    className="rounded-lg bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-700"
                >
                    {copied ? "Đã sao chép" : "Sao chép"}
                </button>
                <button
                    onClick={onClose}
                    className="rounded-lg border border-green-300 px-3 py-1.5 text-sm font-medium text-green-800 hover:bg-green-100"
                >
                    Đóng
                </button>
            </div>
        </div>
    );
};

export default CredentialsNotice;