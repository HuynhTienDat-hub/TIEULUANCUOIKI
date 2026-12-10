import { Link } from "react-router-dom";

const NotFound = () => (
    <div className="mx-auto max-w-6xl px-4 py-24 text-center">
        <h1 className="text-5xl font-bold text-slate-900">404</h1>
        <p className="mt-3 text-slate-600">Không tìm thấy trang bạn yêu cầu.</p>
        <Link to="/" className="mt-6 inline-block font-medium text-indigo-600 hover:underline">
            Về trang chủ
        </Link>
    </div>
);

export default NotFound;