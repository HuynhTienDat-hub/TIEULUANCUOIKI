import { useState } from "react";
import { getErrorMessage } from "../api/axios";
import { formatDateTime } from "../utils/format";
import Avatar from "./Avatar";
import Alert from "./Alert";

const RoleBadge = ({ role }) =>
    role === "teacher" || role === "admin" ? (
        <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700">
            {role === "admin" ? "Quản trị viên" : "Giảng viên"}
        </span>
    ) : null;

const QuestionItem = ({
    question,
    currentUserId,
    canManage,
    showLesson,
    onAnswer,
    onDeleteQuestion,
    onDeleteAnswer,
    onAccept,
}) => {
    const [replying, setReplying] = useState(false);
    const [text, setText] = useState("");
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");

    const isAsker = question.author._id === currentUserId;
    const canAccept = isAsker || canManage;

    // Câu trả lời đúng lên đầu, còn lại theo thời gian
    const answers = [...question.answers].sort(
        (a, b) => Number(b.accepted) - Number(a.accepted) || new Date(a.createdAt) - new Date(b.createdAt)
    );

    const run = async (fn) => {
        setError("");
        try {
            await fn();
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    const submitAnswer = async (e) => {
        e.preventDefault();
        if (!text.trim()) return;
        setSending(true);
        await run(async () => {
            await onAnswer(question._id, text.trim());
            setText("");
            setReplying(false);
        });
        setSending(false);
    };

    const removeQuestion = () => {
        if (!window.confirm("Xóa câu hỏi này cùng toàn bộ câu trả lời?")) return;
        run(() => onDeleteQuestion(question._id));
    };

    const removeAnswer = (answer) => {
        if (!window.confirm("Xóa câu trả lời này?")) return;
        run(() => onDeleteAnswer(question._id, answer._id));
    };

    return (
        <li className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex gap-3">
                <Avatar name={question.author.fullName} src={question.author.avatar} size="sm" />
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-slate-900">{question.author.fullName}</span>
                        <RoleBadge role={question.author.role} />
                        <span className="text-xs text-slate-400">{formatDateTime(question.createdAt)}</span>
                        {question.resolved && (
                            <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
                                Đã giải quyết
                            </span>
                        )}
                        {question.answerCount === 0 && (
                            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                                Chưa có trả lời
                            </span>
                        )}
                    </div>

                    {showLesson && <p className="mt-0.5 text-xs text-slate-500">Bài học: {question.lessonTitle}</p>}

                    <p className="mt-2 whitespace-pre-line text-sm text-slate-800">{question.content}</p>

                    <div className="mt-2 flex gap-4 text-xs">
                        <button onClick={() => setReplying(!replying)} className="font-medium text-indigo-600 hover:underline">
                            {replying ? "Hủy trả lời" : "Trả lời"}
                        </button>
                        {(isAsker || canManage) && (
                            <button onClick={removeQuestion} className="font-medium text-red-600 hover:underline">
                                Xóa câu hỏi
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {error && (
                <div className="mt-3">
                    <Alert type="error">{error}</Alert>
                </div>
            )}

            {answers.length > 0 && (
                <ul className="mt-3 space-y-2 border-l-2 border-slate-100 pl-4">
                    {answers.map((a) => (
                        <li
                            key={a._id}
                            className={`rounded-lg p-3 ${a.accepted ? "bg-green-50 ring-1 ring-green-200" : "bg-slate-50"}`}
                        >
                            <div className="flex flex-wrap items-center gap-2">
                                <Avatar name={a.author.fullName} src={a.author.avatar} size="sm" />
                                <span className="text-sm font-medium text-slate-900">{a.author.fullName}</span>
                                <RoleBadge role={a.author.role} />
                                <span className="text-xs text-slate-400">{formatDateTime(a.createdAt)}</span>
                                {a.accepted && <span className="text-xs font-semibold text-green-700">✓ Câu trả lời đúng</span>}
                            </div>
                            <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{a.content}</p>

                            <div className="mt-2 flex gap-4 text-xs">
                                {canAccept && (
                                    <button
                                        onClick={() => run(() => onAccept(question._id, a._id, !a.accepted))}
                                        className="font-medium text-green-700 hover:underline"
                                    >
                                        {a.accepted ? "Bỏ đánh dấu đúng" : "Đánh dấu là đúng"}
                                    </button>
                                )}
                                {(a.author._id === currentUserId || canManage) && (
                                    <button onClick={() => removeAnswer(a)} className="font-medium text-red-600 hover:underline">
                                        Xóa
                                    </button>
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            {replying && (
                <form onSubmit={submitAnswer} className="mt-3 space-y-2">
                    <textarea
                        rows={3}
                        maxLength={2000}
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Nhập câu trả lời..."
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                        type="submit"
                        disabled={sending}
                        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                    >
                        {sending ? "Đang gửi..." : "Gửi trả lời"}
                    </button>
                </form>
            )}
        </li>
    );
};

export default QuestionItem;