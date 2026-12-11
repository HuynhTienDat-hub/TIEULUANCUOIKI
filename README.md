# ClassHub – Hệ thống quản lý lớp học trực tuyến

ClassHub là ứng dụng web Full-stack cho phép giảng viên quản lý khóa học, đăng tải tài liệu, giao bài và chấm điểm; sinh viên học tập, nộp bài và theo dõi tiến trình; quản trị viên quản lý người dùng và toàn bộ hệ thống.

> Đề tài XÂY DỰNG HỆ THỐNG QUẢN LÝ LỚP HỌC TRỰC TUYẾN CLASSHUB (ONLINE LEARNING MANAGEMENT SYSTEM)  – Trường Đại học Công nghệ Đồng Nai.

## Tính năng chính

**Quản trị viên**
- Cấp tài khoản từng người hoặc hàng loạt bằng file CSV (email `@classhub.edu.vn`, mật khẩu tạm)
- Khóa/mở khóa, đổi vai trò, đặt lại mật khẩu, xóa tài khoản
- Quản lý danh mục và tất cả khóa học
- Xem thống kê hệ thống và nhật ký hoạt động

**Giảng viên**
- Tạo, sửa, xóa khóa học (mã khóa học, học kỳ, sĩ số, ảnh đại diện)
- Quản lý bài học: nội dung, link video, tài liệu PDF
- Quản lý sinh viên trong lớp, giao bài tập, xem bài nộp, chấm điểm và nhận xét
- Đăng thông báo lớp, trả lời hỏi đáp

**Sinh viên**
- Ghi danh khóa học, học bài, đánh dấu hoàn thành, theo dõi tiến độ
- Nộp bài bằng văn bản hoặc tệp, xem điểm và nhận xét
- Đặt câu hỏi theo từng bài học

**Chung:** đăng nhập, bắt buộc đổi mật khẩu lần đầu, hồ sơ cá nhân và ảnh đại diện, chuông thông báo.

## Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| Frontend | React, Vite, React Router DOM, Axios, Context API, Tailwind CSS |
| Backend | Node.js, Express, RESTful API, JWT, bcryptjs, Multer, express-validator, helmet, express-rate-limit |
| Cơ sở dữ liệu | MongoDB, Mongoose |
| Công cụ | VS Code, Git/GitHub, Postman, MongoDB Compass |

## Cấu trúc thư mục

```
online-classroom/
├── Backend/
│   └── src/ (config, controllers, middlewares, models, routes, utils, app.js, server.js)
├── Frontend/
│   └── src/ (api, components, context, hooks, layouts, pages, utils)
└── README.md
```

## Yêu cầu hệ thống

- Node.js 20 trở lên và npm
- MongoDB Community Server đang chạy ở cổng 27017
- Git

## Cài đặt và chạy dự án

### 1. Tải mã nguồn

```bash
git clone https://github.com/Truonghuy-FrontendDEV/online-classroom.git
cd online-classroom
```

### 2. Chạy Backend

```bash
cd Backend
npm install
```

Tạo file `.env` từ file mẫu:

```bash
# Windows
copy .env.example .env
# macOS / Linux
cp .env.example .env
```

Mở `.env`, điền `JWT_SECRET` bằng một chuỗi ngẫu nhiên dài ít nhất 32 ký tự. Tạo nhanh bằng lệnh:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Nạp dữ liệu mẫu (chạy một lần) rồi khởi động:

```bash
node src/utils/seedAdmin.js
node src/utils/seedDemo.js
node src/utils/seedStudents.js
npm run dev
```

Backend chạy tại http://localhost:5000 (kiểm tra: http://localhost:5000/api/health). Chạy ở chế độ thường dùng `npm start`.

### 3. Chạy Frontend

Mở một terminal mới:

```bash
cd Frontend
npm install
copy .env.example .env
npm run dev
```

Mở http://localhost:5173 trên trình duyệt.

## Tài khoản demo

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Quản trị viên | admin@classhub.edu.vn | Admin@123 |
| Giảng viên | teacher1@classhub.edu.vn | 123456 |
| Sinh viên | student1@classhub.edu.vn | 123456 |

Đây là tài khoản dùng để chạy thử, không dùng khi triển khai thật. Hệ thống không có đăng ký công khai, tài khoản mới do Admin cấp (mật khẩu tạm, bắt buộc đổi ở lần đăng nhập đầu).

## Biến môi trường

| Biến | Mô tả |
|---|---|
| PORT | Cổng Backend (mặc định 5000) |
| MONGO_URI | Chuỗi kết nối MongoDB |
| JWT_SECRET | Khóa ký token, tối thiểu 32 ký tự |
| JWT_EXPIRES_IN | Thời hạn token (ví dụ 7d) |
| CLIENT_URL | Địa chỉ Frontend cho phép gọi API |
| VITE_API_URL | (Frontend) Địa chỉ Backend |

## API chính

Tiền tố `/api`, dữ liệu JSON, xác thực bằng header `Authorization: Bearer <token>`.

| Nhóm | Endpoint tiêu biểu | Quyền |
|---|---|---|
| Auth | `POST /auth/login`, `GET /auth/me`, `PATCH /auth/change-password`, `PATCH /auth/profile`, `POST /auth/avatar` | Công khai / đã đăng nhập |
| Users | `GET /users`, `POST /users`, `POST /users/bulk`, `PATCH /users/:id/status`, `PATCH /users/:id/role`, `POST /users/:id/reset-password`, `DELETE /users/:id` | Admin |
| Categories | `GET /categories`, `POST /categories`, `PUT /categories/:id`, `DELETE /categories/:id` | Xem: công khai; sửa: Admin |
| Courses | `GET /courses`, `GET /courses/:id`, `GET /courses/my`, `POST /courses`, `PUT /courses/:id`, `DELETE /courses/:id`, `POST /courses/:id/lessons`, `POST /courses/:id/thumbnail` | Xem: công khai; sửa: chủ khóa học/Admin |
| Enrollments | `POST /enrollments`, `GET /enrollments/my`, `GET /enrollments/course/:courseId`, `POST /enrollments/course/:courseId/students`, `PATCH /enrollments/:courseId/lessons/:lessonId` | Sinh viên / Giảng viên |
| Assignments | `POST /assignments`, `GET /assignments/course/:courseId`, `GET /assignments/my`, `PUT /assignments/:id`, `DELETE /assignments/:id` | Giảng viên / Sinh viên |
| Submissions | `POST /submissions`, `GET /submissions/my`, `GET /submissions/assignment/:id`, `GET /submissions/:id/file`, `PATCH /submissions/:id/grade` | Sinh viên / Giảng viên |
| Thông báo lớp | `POST /announcements`, `GET /announcements/course/:courseId` | Giảng viên / Thành viên lớp |
| Chuông thông báo | `GET /notifications`, `PATCH /notifications/read-all` | Đã đăng nhập |
| Hỏi đáp | `GET /questions/course/:courseId`, `POST /questions`, `POST /questions/:id/answers`, `PATCH /answers/:id/accept` | Thành viên lớp |
| Thống kê, nhật ký | `GET /stats/admin`, `GET /stats/teacher`, `GET /audit-logs` | Admin / Giảng viên |

## Cơ sở dữ liệu

11 collection: Users, Categories, Courses (bài học nhúng bên trong), Enrollments, Assignments, Submissions, Announcements, Notifications, Questions, Answers, AuditLogs. Sơ đồ ERD và từ điển dữ liệu nằm trong báo cáo.

## Bảo mật

- Mật khẩu băm bằng bcrypt; xác thực JWT; phân quyền theo vai trò và kiểm tra quyền sở hữu dữ liệu ở Backend
- Giới hạn số lần đăng nhập sai, giới hạn tần suất thao tác và tải tệp
- Kiểm tra định dạng và dung lượng tệp tải lên; bài nộp chỉ tải qua API có kiểm tra quyền
- `helmet`, kiểm tra dữ liệu đầu vào, nhật ký hoạt động không thể sửa qua giao diện

## Hạn chế

- Bộ đếm giới hạn tần suất lưu trong bộ nhớ (mất khi khởi động lại Backend)
- Chưa gửi email thật; thông báo cập nhật định kỳ 60 giây, chưa phải thời gian thực
- Tệp tải lên lưu cục bộ trên máy chủ


## Tác giả

1.	Nguyễn Trường Huy (Leader) - 1822000482. Giảng viên hướng dẫn: TS Trần Sơn Hải
2. Huỳnh Tiến Đạt - 1822040584
3. Đỗ Ngọc Quân - 1822020710
4. Vũ Hoàng Thanh - 1822040732

