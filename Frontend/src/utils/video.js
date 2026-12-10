const isHttpUrl = (url) => {
    try {
        return ["http:", "https:"].includes(new URL(url).protocol);
    } catch {
        return false;
    }
};

// Trả về link embed nếu là YouTube, ngược lại trả về null
export const getEmbedUrl = (url) => {
    if (!isHttpUrl(url)) return null;
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");

    let videoId = null;
    if (host === "youtu.be") videoId = u.pathname.slice(1);
    else if (host === "youtube.com" || host === "m.youtube.com") {
        if (u.pathname === "/watch") videoId = u.searchParams.get("v");
        else if (u.pathname.startsWith("/embed/")) videoId = u.pathname.split("/")[2];
    }

    return videoId && /^[\w-]{6,20}$/.test(videoId)
        ? `https://www.youtube.com/embed/${videoId}`
        : null;
};

export { isHttpUrl };