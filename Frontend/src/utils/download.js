import api from "../api/axios";

export const downloadSubmissionFile = async (submissionId, fileName) => {
    let response;
    try {
        response = await api.get(`/submissions/${submissionId}/file`, { responseType: "blob" });
    } catch {
        throw new Error("Không tải được file đính kèm");
    }

    const url = URL.createObjectURL(response.data);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName || "bai-nop";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
};