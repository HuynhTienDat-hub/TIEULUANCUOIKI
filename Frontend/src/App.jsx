import { Routes, Route } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import ChangePassword from "./pages/ChangePassword";
import NotFound from "./pages/NotFound";
import Courses from "./pages/Courses";
import CourseDetail from "./pages/CourseDetail";
import StudentDashboard from "./pages/student/StudentDashboard";
import MyCourses from "./pages/student/MyCourses";
import CourseLearning from "./pages/student/CourseLearning";
import AssignmentList from "./pages/student/AssignmentList";
import AssignmentDetail from "./pages/student/AssignmentDetail";
import Grades from "./pages/student/Grades";
import LearningProgress from "./pages/student/LearningProgress";
import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import TeacherCourses from "./pages/teacher/TeacherCourses";
import CourseForm from "./pages/teacher/CourseForm";
import LessonManagement from "./pages/teacher/LessonManagement";
import StudentManagement from "./pages/teacher/StudentManagement";
import AssignmentManagement from "./pages/teacher/AssignmentManagement";
import SubmissionManagement from "./pages/teacher/SubmissionManagement";
import GradeSubmission from "./pages/teacher/GradeSubmission";
import AdminDashboard from "./pages/admin/AdminDashboard";
import UserManagement from "./pages/admin/UserManagement";
import CategoryManagement from "./pages/admin/CategoryManagement";
import AdminCourses from "./pages/admin/AdminCourses";
import Profile from "./pages/Profile";
import UserImport from "./pages/admin/UserImport";
import AnnouncementManagement from "./pages/teacher/AnnouncementManagement";
import QuestionManagement from "./pages/teacher/QuestionManagement";
import AuditLogs from "./pages/admin/AuditLogs";

const App = () => (
  <Routes>
    <Route element={<MainLayout />}>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />

      <Route path="/courses" element={<Courses />} />
      <Route path="/courses/:id" element={<CourseDetail />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/change-password" element={<ChangePassword />} />
      </Route>

      <Route element={<ProtectedRoute roles={["admin"]} />}>
        <Route path="/admin" element={<DashboardLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="users/import" element={<UserImport />} />
          <Route path="categories" element={<CategoryManagement />} />
          <Route path="courses" element={<AdminCourses />} />
          <Route path="audit-logs" element={<AuditLogs />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute roles={["teacher"]} />}>
        <Route path="/teacher" element={<DashboardLayout />}>
          <Route index element={<TeacherDashboard />} />
          <Route path="courses" element={<TeacherCourses />} />
          <Route path="courses/new" element={<CourseForm key="new" />} />
          <Route path="courses/:id/edit" element={<CourseForm key="edit" />} />
          <Route path="courses/:id/lessons" element={<LessonManagement />} />

          <Route path="courses/:id/students" element={<StudentManagement />} />
          <Route path="courses/:id/assignments" element={<AssignmentManagement />} />
          <Route path="courses/:id/announcements" element={<AnnouncementManagement />} />
          <Route path="assignments/:id/submissions" element={<SubmissionManagement />} />
          <Route path="submissions/:id/grade" element={<GradeSubmission />} />
          <Route path="courses/:id/questions" element={<QuestionManagement />} />

        </Route>
      </Route>
      <Route element={<ProtectedRoute roles={["student"]} />}>
        <Route path="/student" element={<DashboardLayout />}>
          <Route index element={<StudentDashboard />} />
          <Route path="courses" element={<MyCourses />} />
          <Route path="assignments" element={<AssignmentList />} />
          <Route path="assignments/:id" element={<AssignmentDetail />} />
          <Route path="grades" element={<Grades />} />
          <Route path="progress" element={<LearningProgress />} />
        </Route>
        <Route path="/student/courses/:id/learn" element={<CourseLearning />} />
      </Route>

      <Route path="/profile" element={<Profile />} />

      <Route path="*" element={<NotFound />} />
    </Route>
  </Routes>
);

export default App;