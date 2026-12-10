import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";

await connectDB();

const email = "admin@classhub.edu.vn";
const exists = await User.findOne({ email });

if (exists) {
    console.log("Admin đã tồn tại:", email);
} else {
    await User.create({
        fullName: "Quản trị viên",
        email,
        password: "Admin@123",
        role: "admin",
    });
    console.log("Đã tạo Admin:", email, "/ mật khẩu: Admin@123");
}

await mongoose.disconnect();