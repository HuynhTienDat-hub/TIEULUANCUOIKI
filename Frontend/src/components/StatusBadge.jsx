const styles = {
    pending: { label: "Chưa nộp", className: "bg-amber-50 text-amber-700" },
    submitted: { label: "Đã nộp", className: "bg-blue-50 text-blue-700" },
    graded: { label: "Đã chấm", className: "bg-green-50 text-green-700" },
    overdue: { label: "Quá hạn", className: "bg-red-50 text-red-700" },
};

// status: pending | submitted | graded | overdue
const StatusBadge = ({ status }) => {
    const s = styles[status] || styles.pending;
    return (
        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${s.className}`}>{s.label}</span>
    );
};

export default StatusBadge;