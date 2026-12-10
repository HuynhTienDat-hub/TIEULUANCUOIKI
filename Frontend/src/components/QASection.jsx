import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/axios";
import { useAuth } from "../hooks/useAuth";
import QuestionItem from "./QuestionItem";
import Spinner from "./Spinner";
import Alert from "./Alert";

const QASection = ({
    courseId,
    lessonId,
    canManage = false,
    allowAsk = false,
    showLesson = false,
    showFilters = false,
}) => {
    const { user } = useAuth();
    const [questions, setQuestions] = useState([]);
    const [status, setStatus] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [content, setContent] = useState("");
    const [asking, setAsking] = useState(false);

    useEffect(() => {
        let ignore = false;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLoading(true);

        api
            .get(`/questions/course/${courseId}`, {
                params: {
                    lessonId: lessonId || undefined,
                    status: status === "all" ? undefined : status,
                },
            })
            .then((res) => {
                if (ignore) return;
                setQuestions(res.data.data);
                setError("");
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
    }, [courseId, lessonId, status]);

    const handleAsk = async (e) => {
        e.preventDefault();
        setError("");
        if (!content.trim()) return;

        setAsking(true);
        try {
            const { data } = await api.post("/questions", { courseId, lessonId, content: content.trim() });
            setQuestions((prev) => [data.data, ...prev]);
            setContent("");
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setAsking(false);
        }
    };

    // Các hàm dưới ném lỗi lên để QuestionItem tự hiển thị
    const addAnswer = async (questionId, text) => {
        const { data } = await api.post(`/questions/${questionId}/answers`, { content: text });
        setQuestions((prev) =>
            prev.map((q) =>
                q._id === questionId ? { ...q, ...data.question, answers: [...q.answers, data.data] } : q
            )
        );
    };

    const removeQuestion = async (questionId) => {
        await api.delete(`/questions/${questionId}`);
        setQuestions((prev) => prev.filter((q) => q._id !== questionId));
    };

    const removeAnswer = async (questionId, answerId) => {
        const { data } = await api.delete(`/answers/${answerId}`);
        setQuestions((prev) =>
            prev.map((q) =>
                q._id === questionId
                    ? { ...q, ...data.question, answers: q.answers.filter((a) => a._id !== answerId) }
                    : q
            )
        );
    };

    const setAccepted = async (questionId, answerId, accepted) => {
        const { data } = await api.patch(`/answers/${answerId}/accept`, { accepted });
        setQuestions((prev) =>
            prev.map((q) =>
                q._id === questionId
                    ? {
                        ...q,
                        ...data.question,
                        answers: q.answers.map((a) => ({ ...a, accepted: a._id === data.acceptedAnswerId })),
                    }
                    : q
            )
        );
    };

    return (
        <section>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold">
                    Hỏi đáp{questions.length > 0 ? ` (${questions.length})` : ""}
                </h2>
                {showFilters && (
                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                        <option value="all">Tất cả câu hỏi</option>
                        <option value="unanswered">Chưa có trả lời</option>
                        <option value="resolved">Đã giải quyết</option>
                    </select>
                )}
            </div>

            {allowAsk && (
                <form onSubmit={handleAsk} className="mt-3 space-y-2">
                    <textarea
                        rows={3}
                        maxLength={2000}
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Đặt câu hỏi về nội dung bài học này..."
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                        type="submit"
                        disabled={asking}
                        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                    >
                        {asking ? "Đang gửi..." : "Gửi câu hỏi"}
                    </button>
                </form>
            )}

            <div className="mt-3">
                <Alert type="error">{error}</Alert>
            </div>

            {loading ? (
                <div className="flex justify-center py-8">
                    <Spinner />
                </div>
            ) : questions.length === 0 && !error ? (
                <p className="mt-3 rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
                    {allowAsk ? "Chưa có câu hỏi nào. Hãy là người đầu tiên đặt câu hỏi." : "Chưa có câu hỏi nào."}
                </p>
            ) : (
                <ul className="mt-3 space-y-3">
                    {questions.map((q) => (
                        <QuestionItem
                            key={q._id}
                            question={q}
                            currentUserId={user.id}
                            canManage={canManage}
                            showLesson={showLesson}
                            onAnswer={addAnswer}
                            onDeleteQuestion={removeQuestion}
                            onDeleteAnswer={removeAnswer}
                            onAccept={setAccepted}
                        />
                    ))}
                </ul>
            )}
        </section>
    );
};

export default QASection; 