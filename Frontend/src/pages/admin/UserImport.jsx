import { useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import { downloadTextFile, toCsv } from "../../utils/csv";
import { MAX_IMPORT_ROWS, parseUserImport } from "../../utils/userImport";
import { roleLabel } from "../../components/Navbar";
import StatCard from "../../components/StatCard";
import Alert from "../../components/Alert";

const MAX_FILE_SIZE = 1024 * 1024;

const downloadTemplate = () => {
    const rows = [
        ["Họ tên", "Email", "Vai trò", "Mã số"],
        ["Nguyễn Văn An", "an.nv", "Sinh viên", "SV2024001"],
        ["Trần Thị Bình", "binh.tt", "Sinh viên", "SV2024002"],
        ["Lê Minh Châu", "chau.lm", "Giảng viên", "GV001"],
    ];
    downloadTextFile("mau-cap-tai-khoan.csv", toCsv(rows));
};

const UserImport = () => {
    const [fileName, setFileName] = useState("");
    const [parsed, setParsed] = useState(null); // { error, rows }
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [report, setReport] = useState(null); // kết quả sau khi cấp

    const reset = () => {
        setFileName("");
        setParsed(null);
        setError("");
        setReport(null);
    };

    const handleFile = async (e) => {
        const file = e.target.files[0];
        e.target.value = "";
        if (!file) return;

        reset();
        if (!file.name.toLowerCase().endsWith(".csv")) {
            setError("Chỉ chấp nhận file .csv");
            return;
        }
        if (file.size > MAX_FILE_SIZE) {
            setError("File vượt quá 1 MB");
            return;
        }

        const result = parseUserImport(await file.text());
        if (result.error) {
            setError(result.error);
            return;
        }
        if (result.rows.length > MAX_IMPORT_ROWS) {
            setError(`Mỗi lần chỉ nhập tối đa ${MAX_IMPORT_ROWS} dòng. Hãy chia nhỏ file.`);
            return;
        }

        setFileName(file.name);
        setParsed(result);
    };

    const validRows = parsed ? parsed.rows.filter((r) => !r.error) : [];
    const invalidRows = parsed ? parsed.rows.filter((r) => r.error) : [];

    const handleSubmit = async () => {
        setError("");
        setSubmitting(true);
        try {
            const { data } = await api.post("/users/bulk", {
                users: validRows.map(({ fullName, email, role, userCode }) => ({
                    fullName,
                    email,
                    role,
                    userCode,
                })),
            });

            // Gộp kết quả của Backend với các dòng đã bị loại ở bước xem trước
            const fromServer = data.results.map((r, i) => ({ ...r, row: validRows[i].row }));
            const skipped = invalidRows.map((r) => ({
                row: r.row,
                fullName: r.fullName,
                email: r.email,
                role: r.role,
                userCode: r.userCode,
                status: "error",
                error: r.error,
            }));
            setReport([...fromServer, ...skipped].sort((a, b) => a.row - b.row));
            setParsed(null);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    const exportReport = () => {
        const rows = [
            ["Dòng", "Họ tên", "Email", "Vai trò", "Mã số", "Trạng thái", "Mật khẩu tạm thời", "Ghi chú"],
            ...report.map((r) => [
                r.row,
                r.fullName,
                r.email,
                roleLabel[r.role] || r.role,
                r.userCode,
                r.status === "created" ? "Đã cấp" : "Lỗi",
                r.tempPassword || "",
                r.error || "",
            ]),
        ];
        downloadTextFile("ket-qua-cap-tai-khoan.csv", toCsv(rows));
    };

    const createdCount = report ? report.filter((r) => r.status === "created").length : 0;

    return (
        <div className="space-y-6">
            <div>
                <Link to="/admin/users" className="text-sm text-indigo-600 hover:underline">
                    ← Quản lý người dùng
                </Link>
                <h1 className="mt-2 text-2xl font-bold">Cấp tài khoản từ file CSV</h1>
                <p className="text-slate-500">Cấp nhiều tài khoản sinh viên và giảng viên trong một lần</p>
            </div>

            <Alert type="error">{error}</Alert>

            {/* Bước 1 và 2: hướng dẫn, chọn file */}
            {!report && (
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h2 className="text-lg font-semibold">Chuẩn bị file</h2>
                    <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">
                        <li>
                            Các cột: <strong>Họ tên</strong>, <strong>Email</strong>, <strong>Vai trò</strong> (Sinh
                            viên hoặc Giảng viên, để trống là Sinh viên), <strong>Mã số</strong> (không bắt buộc).
                        </li>
                        <li>
                            Cột Email chỉ cần ghi phần đầu (ví dụ <code>an.nv</code>), hệ thống tự thêm
                            @classhub.edu.vn.
                        </li>
                        <li>Tối đa {MAX_IMPORT_ROWS} dòng mỗi lần. Lưu file dạng CSV UTF-8.</li>
                        <li>Nhớ xóa 3 dòng ví dụ trong file mẫu trước khi nhập.</li>
                    </ul>

                    <div className="mt-5 flex flex-wrap items-center gap-3">
                        <button
                            onClick={downloadTemplate}
                            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                        >
                            Tải file mẫu
                        </button>
                        <label className="cursor-pointer rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
                            Chọn file CSV
                            <input type="file" accept=".csv,text/csv" className="hidden" onChange={handleFile} />
                        </label>
                        {fileName && <span className="text-sm text-slate-500">{fileName}</span>}
                    </div>
                </section>
            )}

            {/* Bước 3: xem trước */}
            {parsed && (
                <section className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-3">
                        <StatCard label="Tổng số dòng" value={parsed.rows.length} />
                        <StatCard label="Hợp lệ" value={validRows.length} />
                        <StatCard label="Có lỗi (sẽ bị bỏ qua)" value={invalidRows.length} />
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                        <table className="w-full min-w-176 text-left text-sm">
                            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Dòng</th>
                                    <th className="px-4 py-3 font-medium">Họ tên</th>
                                    <th className="px-4 py-3 font-medium">Email</th>
                                    <th className="px-4 py-3 font-medium">Vai trò</th>
                                    <th className="px-4 py-3 font-medium">Mã số</th>
                                    <th className="px-4 py-3 font-medium">Kiểm tra</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {parsed.rows.map((r) => (
                                    <tr key={r.row} className={r.error ? "bg-red-50/50" : ""}>
                                        <td className="px-4 py-2.5 text-slate-500">{r.row}</td>
                                        <td className="px-4 py-2.5">{r.fullName}</td>
                                        <td className="px-4 py-2.5">{r.email}</td>
                                        <td className="px-4 py-2.5">{roleLabel[r.role] || r.role}</td>
                                        <td className="px-4 py-2.5">{r.userCode}</td>
                                        <td className="px-4 py-2.5">
                                            {r.error ? (
                                                <span className="text-red-700">{r.error}</span>
                                            ) : (
                                                <span className="text-green-700">Hợp lệ</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            onClick={handleSubmit}
                            disabled={submitting || validRows.length === 0}
                            className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                        >
                            {submitting ? "Đang cấp tài khoản..." : `Cấp ${validRows.length} tài khoản`}
                        </button>
                        <button
                            onClick={reset}
                            disabled={submitting}
                            className="rounded-lg border border-slate-300 px-5 py-2.5 font-medium text-slate-700 hover:bg-slate-100"
                        >
                            Chọn file khác
                        </button>
                        {submitting && (
                            <span className="text-sm text-slate-500">Việc này có thể mất vài chục giây, vui lòng chờ.</span>
                        )}
                    </div>
                </section>
            )}

            {/* Bước 4: kết quả */}
            {report && (
                <section className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-3">
                        <StatCard label="Tổng số dòng" value={report.length} />
                        <StatCard label="Đã cấp thành công" value={createdCount} />
                        <StatCard label="Lỗi" value={report.length - createdCount} />
                    </div>

                    <Alert type="info">
                        Mật khẩu tạm thời chỉ hiển thị một lần và không được lưu lại. Hãy tải bảng kết quả trước khi
                        rời trang. File chứa mật khẩu nên cần lưu cẩn thận và xóa sau khi đã gửi cho người dùng.
                    </Alert>

                    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                        <table className="w-full min-w-208 text-left text-sm">
                            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Dòng</th>
                                    <th className="px-4 py-3 font-medium">Họ tên</th>
                                    <th className="px-4 py-3 font-medium">Email</th>
                                    <th className="px-4 py-3 font-medium">Trạng thái</th>
                                    <th className="px-4 py-3 font-medium">Mật khẩu tạm thời</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {report.map((r) => (
                                    <tr key={r.row}>
                                        <td className="px-4 py-2.5 text-slate-500">{r.row}</td>
                                        <td className="px-4 py-2.5">{r.fullName}</td>
                                        <td className="px-4 py-2.5">{r.email}</td>
                                        <td className="px-4 py-2.5">
                                            {r.status === "created" ? (
                                                <span className="text-green-700">Đã cấp</span>
                                            ) : (
                                                <span className="text-red-700">{r.error}</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-2.5 font-mono">{r.tempPassword || ""}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <button
                            onClick={exportReport}
                            className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700"
                        >
                            Tải bảng kết quả (CSV)
                        </button>
                        <button
                            onClick={reset}
                            className="rounded-lg border border-slate-300 px-5 py-2.5 font-medium text-slate-700 hover:bg-slate-100"
                        >
                            Nhập file khác
                        </button>
                        <Link
                            to="/admin/users"
                            className="rounded-lg border border-slate-300 px-5 py-2.5 font-medium text-slate-700 hover:bg-slate-100"
                        >
                            Về danh sách người dùng
                        </Link>
                    </div>
                </section>
            )}
        </div>
    );
};

export default UserImport;