const Spinner = ({ className = "h-8 w-8" }) => (
    <div
        className={`animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600 ${className}`}
        role="status"
        aria-label="Đang tải"
    />
);

export default Spinner;