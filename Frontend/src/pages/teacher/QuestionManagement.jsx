import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import CourseManageTabs from "../../components/CourseManageTabs";
import QASection from "../../components/QASection";
import Spinner from "../../components/Spinner";
import Alert from "../../components/Alert";

const QuestionManagement = () => {
    const { id } = useParams();
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [forbidden, setForbidden] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let ignore = false;
        api
            .get(`/courses/${id}`)
            .then((res) => {
                if (ignore) return;
                const c = res.data.data;
                if (!c.access.isOwner) {
                    setForbidden(true);
                    return;
                }
                setCourse(c);
            })
            .catch((err) => {
                if (!ignore) setError(getErrorMessage(err));
            })
            .finally(() => {
                if (!ignore) setLoading(false);
            });
        return () => {
            ignore = true;
        };
    }, [id]);

    if (loading) {
        return (
            <div className="flex justify-center py-20">
                <Spinner />
            </div>
        );
    }

    if (forbidden || !course) {
        return (
            <div>
                <Alert type="error">{forbidden ? "Bạn không có quyền với khóa học này." : error}</Alert>
                <Link
                    to="/teacher/courses"
                    className="mt-4 inline-block font-medium text-indigo-600 hover:underline"
                >
                    Về danh sách khóa học
                </Link>
            </div>
        );
    }

    return (
        <div>
            <Link to="/teacher/courses" className="text-sm text-indigo-600 hover:underline">
                ← Khóa học của tôi
            </Link>
            <h1 className="mt-2 mb-6 text-2xl font-bold">{course.title}</h1>

            <CourseManageTabs courseId={id} />

            <QASection courseId={id} canManage showLesson showFilters />
        </div>
    );
};

export default QuestionManagement;