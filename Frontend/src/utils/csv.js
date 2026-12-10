// Excel ở Việt Nam thường dùng dấu chấm phẩy, nơi khác dùng dấu phẩy: tự nhận biết theo dòng đầu
const detectDelimiter = (text) => {
    const firstLine = text.split(/\r?\n/, 1)[0] || "";
    const semicolons = (firstLine.match(/;/g) || []).length;
    const commas = (firstLine.match(/,/g) || []).length;
    return semicolons > commas ? ";" : ",";
};

// Đọc CSV thành mảng các dòng (mỗi dòng là mảng ô). Hỗ trợ ô trong ngoặc kép.
export const parseCsv = (input) => {
    const text = input.replace(/^\uFEFF/, "");
    const delimiter = detectDelimiter(text);
    const rows = [];
    let row = [];
    let field = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
        const ch = text[i];

        if (inQuotes) {
            if (ch === '"') {
                if (text[i + 1] === '"') {
                    field += '"';
                    i++;
                } else {
                    inQuotes = false;
                }
            } else {
                field += ch;
            }
        } else if (ch === '"') {
            inQuotes = true;
        } else if (ch === delimiter) {
            row.push(field);
            field = "";
        } else if (ch === "\n" || ch === "\r") {
            if (ch === "\r" && text[i + 1] === "\n") i++;
            row.push(field);
            field = "";
            rows.push(row);
            row = [];
        } else {
            field += ch;
        }
    }
    if (field !== "" || row.length) {
        row.push(field);
        rows.push(row);
    }

    return rows.filter((r) => r.some((cell) => cell.trim() !== ""));
};

// Chống "CSV injection": ô bắt đầu bằng = + - @ có thể bị Excel hiểu là công thức
const escapeCell = (value) => {
    let s = String(value ?? "");
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return /["\n\r;,]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

// Tạo nội dung CSV (có BOM để Excel đọc đúng tiếng Việt)
export const toCsv = (rows, delimiter = ";") =>
    "\uFEFF" + rows.map((r) => r.map(escapeCell).join(delimiter)).join("\r\n");

export const downloadTextFile = (filename, content, type = "text/csv;charset=utf-8") => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
};