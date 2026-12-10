const Pagination = ({ page, totalPages, onChange }) => {
    if (!totalPages || totalPages <= 1) return null;

    const buttonClass =
        "rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40";

    return (
        <div className="mt-8 flex items-center justify-center gap-3 text-sm">
            <button className={buttonClass} disabled={page <= 1} onClick={() => onChange(page - 1)}>
                Trước
            </button>
            <span className="text-slate-600">
                Trang {page} / {totalPages}
            </span>
            <button
                className={buttonClass}
                disabled={page >= totalPages}
                onClick={() => onChange(page + 1)}
            >
                Sau
            </button>
        </div>
    );
};

export default Pagination;