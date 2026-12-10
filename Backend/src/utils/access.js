// Chủ khóa học hoặc admin
export const canManageCourse = (course, user) =>
    user.role === "admin" || course.teacher.toString() === user._id.toString();