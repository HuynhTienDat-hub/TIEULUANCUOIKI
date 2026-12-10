import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";

await connectDB();

const students = [
    { fullName: "Nguyễn Văn An", email: "student1@classhub.edu.vn", userCode: "SV001" },
    { fullName: "Trần Thị Bình", email: "student2@classhub.edu.vn", userCode: "SV002" },
    { fullName: "Lê Minh Châu", email: "student3@classhub.edu.vn", userCode: "SV003" },
];

for (const s of students) {
    if (await User.exists({ $or: [{ email: s.email }, { userCode: s.userCode }] })) {
        console.log("Đã có:", s.email);
        continue;
    }
    await User.create({ ...s, role: "student", password: "123456" });
    console.log("Đã tạo:", s.email);
}

await mongoose.disconnect();