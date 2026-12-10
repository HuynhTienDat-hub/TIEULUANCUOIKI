const ProgressBar = ({ value = 0 }) => (
    <div>
        <div className="mb-1 flex justify-between text-xs text-slate-500">
            <span>Tiến độ</span>
            <span>{value}%</span>
        </div>
        <div
            className="h-2 overflow-hidden rounded-full bg-slate-200"
            role="progressbar"
            aria-valuenow={value}
            aria-valuemin={0}
            aria-valuemax={100}
        >
            <div
                className="h-full rounded-full bg-indigo-600 transition-all"
                style={{ width: `${value}%` }}
            />
        </div>
    </div>
);

export default ProgressBar;