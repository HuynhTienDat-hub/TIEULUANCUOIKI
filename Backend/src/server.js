import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/db.js";

const secret = process.env.JWT_SECRET || "";
if (secret.length < 32 || secret.includes("doi_chuoi_bi_mat")) {
    const message =
        "JWT_SECRET quá yếu hoặc còn là giá trị mẫu. Hãy đặt một chuỗi ngẫu nhiên dài ít nhất 32 ký tự trong file .env";
    if (process.env.NODE_ENV === "production") {
        console.error(message);
        process.exit(1);
    }
    console.warn(`Cảnh báo: ${message}`);
}

const PORT = process.env.PORT || 5000;

await connectDB();

app.listen(PORT, () => {
    console.log(`Server chạy tại http://localhost:${PORT}`);
});