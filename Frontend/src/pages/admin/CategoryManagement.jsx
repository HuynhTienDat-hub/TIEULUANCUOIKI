import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../../api/axios";
import CategoryForm from "../../components/CategoryForm";
import Spinner from "../../components/Spinner";
import Alert from "../../components/Alert";

const sortByName = (list) => [...list].sort((a, b) => a.name.localeCompare(b.name, "vi"));

const CategoryManagement = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showAdd, setShowAdd] = useState(false);
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        let ignore = false;
        api
            .get("/categories")
            .then((res) => {
                if (!ignore) setCategories(res.data.data);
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

    // Các hàm này ném lỗi lên để CategoryForm tự hiển thị
    const addCategory = async (payload) => {
        const { data } = await api.post("/categories", payload);
        setCategories((prev) => sortByName([...prev, { ...data.data, courseCount: 0 }]));
        setShowAdd(false);
    };

    const updateCategory = async (id, payload) => {
        const { data } = await api.put(`/categories/${id}`, payload);
        setCategories((prev) =>
            sortByName(prev.map((c) => (c._id === id ? { ...c, ...data.data } : c)))
        );
        setEditingId(null);
    };

    const deleteCategory = async (category) => {
        if (!window.confirm(`Xóa danh mục "${category.name}"?`)) return;

        setError("");
        try {
            await api.delete(`/categories/${category._id}`);
            setCategories((prev) => prev.filter((c) => c._id !== category._id));
        } catch (err) {
            setError(getErrorMessage(err)); // ví dụ: danh mục còn khóa học
        }
    };

    return (
        <div>
            <h1 className="text-2xl font-bold">Quản lý danh mục</h1>
            <p className="mb-6 text-slate-500">Danh mục dùng để phân loại khóa học</p>

            <Alert type="error">{error}</Alert>

            {loading ? (
                <div className="flex justify-center py-20">
                    <Spinner />
                </div>
            ) : (
                <>
                    <ul className="mt-4 space-y-3">
                        {categories.map((c) => (
                            <li key={c._id} className="rounded-xl border border-slate-200 bg-white p-4">
                                {editingId === c._id ? (
                                    <CategoryForm
                                        initial={c}
                                        submitLabel="Lưu danh mục"
                                        onSubmit={(payload) => updateCategory(c._id, payload)}
                                        onCancel={() => setEditingId(null)}
                                    />
                                ) : (
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="font-medium text-slate-900">{c.name}</p>
                                            {c.description && <p className="mt-1 text-sm text-slate-500">{c.description}</p>}
                                            <p className="mt-1 text-xs text-slate-400">{c.courseCount} khóa học</p>
                                        </div>
                                        <div className="flex gap-3 text-sm">
                                            <button
                                                onClick={() => setEditingId(c._id)}
                                                className="font-medium text-indigo-600 hover:underline"
                                            >
                                                Sửa
                                            </button>
                                            <button
                                                onClick={() => deleteCategory(c)}
                                                className="font-medium text-red-600 hover:underline"
                                            >
                                                Xóa
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>

                    {categories.length === 0 && !showAdd && (
                        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
                            Chưa có danh mục nào.
                        </p>
                    )}

                    <div className="mt-4">
                        {showAdd ? (
                            <CategoryForm
                                submitLabel="Thêm danh mục"
                                onSubmit={addCategory}
                                onCancel={() => setShowAdd(false)}
                            />
                        ) : (
                            <button
                                onClick={() => setShowAdd(true)}
                                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                            >
                                + Thêm danh mục
                            </button>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

export default CategoryManagement;