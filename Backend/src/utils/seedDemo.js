import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Category from "../models/Category.js";
import Course from "../models/Course.js";

await connectDB();

// Giảng viên demo (dùng lại nếu đã tạo ở bước đăng ký trước)
let teacher = await User.findOne({ email: "teacher1@classhub.edu.vn" });
if (!teacher) {
    teacher = await User.create({
        fullName: "Trần Ngọc Bích",
        email: "teacher1@test.com",
        password: "123456",
        role: "teacher",
    });
}

const getCategory = async (name, description) =>
    (await Category.findOne({ name })) || (await Category.create({ name, description }));

const programming = await getCategory("Lập trình", "Các khóa học lập trình");
const design = await getCategory("Thiết kế", "Các khóa học thiết kế");

const lessons = (titles) =>
    titles.map((title, i) => ({
        title,
        content: `Nội dung bài học: ${title}`,
        order: i + 1,
    }));

const demoCourses = [
    {
        title: "Lập trình Web với React",
        description: "Làm quen React từ đầu: component, hooks, router và gọi API. Cuối khóa bạn xây dựng được một ứng dụng web hoàn chỉnh.",
        category: programming._id,
        lessons: lessons(["Giới thiệu React", "Component và Props", "State và Hooks", "React Router"]),
    },
    {
        title: "Node.js và MongoDB cơ bản",
        description: "Xây dựng RESTful API với Express và MongoDB: xác thực JWT, phân quyền và upload file.",
        category: programming._id,
        lessons: lessons(["Cài đặt môi trường", "Express và REST API", "Mongoose và MongoDB", "JWT Authentication"]),
    },
    {
        title: "Nhập môn Python",
        description: "Học cú pháp Python, xử lý dữ liệu và viết các chương trình nhỏ đầu tiên.",
        category: programming._id,
        lessons: lessons(["Biến và kiểu dữ liệu", "Điều kiện và vòng lặp", "Hàm và module"]),
    },
    {
        title: "Thiết kế giao diện với Figma",
        description: "Nắm vững nguyên tắc thiết kế giao diện và thực hành dựng prototype trên Figma.",
        category: design._id,
        lessons: lessons(["Làm quen Figma", "Bố cục và màu sắc", "Typography", "Prototype"]),
    },
];

for (const data of demoCourses) {
    const exists = await Course.findOne({ title: data.title });
    if (exists) {
        console.log("Đã có:", data.title);
        continue;
    }
    await Course.create({ ...data, teacher: teacher._id, status: "published" });
    console.log("Đã tạo:", data.title);
}

await mongoose.disconnect();