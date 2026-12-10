import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Category from "../models/Category.js";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import Assignment from "../models/Assignment.js";
import Submission from "../models/Submission.js";

await connectDB();

// Đồng bộ index để MongoDB tạo các unique index
for (const m of [User, Category, Course, Enrollment, Assignment, Submission]) {
    await m.syncIndexes();
    console.log(`Đã tạo collection và index: ${m.collection.name}`);
}

// Thử validation: thiếu dữ liệu bắt buộc phải báo lỗi
try {
    await User.create({ fullName: "A", email: "sai-email", password: "123" });
} catch (e) {
    console.log("Validation hoạt động:", Object.keys(e.errors).join(", "));
}

await mongoose.disconnect();