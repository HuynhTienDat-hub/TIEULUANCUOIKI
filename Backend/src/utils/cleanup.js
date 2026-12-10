import Question from "../models/Question.js";
import Answer from "../models/Answer.js";

// Tính lại số câu trả lời và trạng thái đã giải quyết của một câu hỏi
export const refreshQuestionStats = async (questionId) => {
    const [answerCount, accepted] = await Promise.all([
        Answer.countDocuments({ question: questionId }),
        Answer.exists({ question: questionId, accepted: true }),
    ]);
    const stats = { answerCount, resolved: !!accepted };
    await Question.updateOne({ _id: questionId }, stats);
    return stats;
};

// Xóa các câu hỏi khớp điều kiện cùng toàn bộ câu trả lời của chúng
export const deleteQuestionsWhere = async (filter) => {
    const questions = await Question.find(filter).select("_id").lean();
    const ids = questions.map((q) => q._id);
    if (ids.length === 0) return;
    await Answer.deleteMany({ question: { $in: ids } });
    await Question.deleteMany({ _id: { $in: ids } });
};

// Xóa các câu trả lời khớp điều kiện, rồi tính lại thống kê các câu hỏi bị ảnh hưởng
export const deleteAnswersWhere = async (filter) => {
    const answers = await Answer.find(filter).select("question").lean();
    if (answers.length === 0) return;
    const questionIds = [...new Set(answers.map((a) => String(a.question)))];
    await Answer.deleteMany(filter);
    await Promise.all(questionIds.map(refreshQuestionStats));
};