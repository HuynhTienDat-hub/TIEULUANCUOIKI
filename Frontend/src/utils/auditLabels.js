export const AUDIT_ACTION_LABELS = {
    "auth.login_failed": "Đăng nhập thất bại",
    "auth.login_blocked": "Tạm khóa đăng nhập do sai nhiều lần",
    "auth.password_changed": "Đổi mật khẩu",
    "user.created": "Cấp tài khoản",
    "user.bulk_created": "Cấp tài khoản hàng loạt",
    "user.info_updated": "Sửa thông tin người dùng",
    "user.status_changed": "Khóa / mở khóa tài khoản",
    "user.role_changed": "Đổi vai trò",
    "user.password_reset": "Đặt lại mật khẩu",
    "user.deleted": "Xóa người dùng",
    "category.created": "Thêm danh mục",
    "category.updated": "Sửa danh mục",
    "category.deleted": "Xóa danh mục",
    "course.status_changed": "Ẩn / đăng khóa học",
    "course.deleted": "Xóa khóa học",
    "assignment.deleted": "Xóa bài tập",
    "submission.graded": "Chấm điểm",
    "enrollment.students_added": "Thêm sinh viên vào lớp",
    "enrollment.student_removed": "Xóa sinh viên khỏi lớp",
};

// Các hành động cần chú ý: hiển thị màu đỏ
export const isSensitiveAction = (action) =>
    /deleted|failed|blocked|password_reset|student_removed/.test(action);