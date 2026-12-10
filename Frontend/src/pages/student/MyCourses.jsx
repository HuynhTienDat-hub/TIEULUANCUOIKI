import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import EnrolledCourseCard from "../../components/EnrolledCourseCard";
import Spinner from "../../components/Spinner";
import Alert from "../../components/Alert";

const MyCourses = () => {
    const [enrollments, setEnrollments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let ignore = false;
        api
            .get("/enrollments/my")
            .then((res) => {
                if (!ignore) setEnrollments(res.data.data);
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
    }, []);

    return (
        <div>
            <h1 className="text-2xl font-bold">Khóa học của tôi</h1>
            <p className="mb-6 text-slate-500">Các khóa học bạn đã ghi danh</p>

            <Alert type="error">{error}</Alert>

            {loading ? (
                <div className="flex justify-center py-20">
                    <Spinner />
                </div>
            ) : enrollments.length === 0 && !error ? (
                <p className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
                    Bạn chưa ghi danh khóa học nào.{" "}
                    <Link to="/courses" className="font-medium text-indigo-600 hover:underline">
                        Khám phá khóa học
                    </Link>
                </p>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {enrollments.map((e) => (
                        <EnrolledCourseCard key={e._id} enrollment={e} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyCourses;