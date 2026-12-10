const FormInput = ({ label, id, error, ...props }) => (
    <div>
        <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">
            {label}
        </label>
        <input
            id={id}
            className={`w-full rounded-lg border px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-indigo-500 ${error ? "border-red-400" : "border-slate-300"
                }`}
            {...props}
        />
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
);

export default FormInput;