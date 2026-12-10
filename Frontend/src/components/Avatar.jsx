import { assetUrl } from "../utils/assetUrl";

const sizes = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-28 w-28 text-4xl",
};

// Lấy chữ cái đầu của hai từ cuối trong tên (tên người Việt: họ ở đầu)
const getInitials = (name = "") =>
    name
        .trim()
        .split(/\s+/)
        .slice(-2)
        .map((word) => word.charAt(0))
        .join("")
        .toUpperCase() || "?";

const Avatar = ({ name, src, size = "md" }) =>
    src ? (
        <img src={assetUrl(src)} alt={name} className={`${sizes[size]} shrink-0 rounded-full object-cover`} />
    ) : (
        <div
            className={`${sizes[size]} flex shrink-0 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700`}
            aria-label={name}
        >
            {getInitials(name)}
        </div>
    );

export default Avatar;