/**
 * Click-to-load video.
 *
 * A video starts as a still image linking to YouTube (see `.video` in
 * style.css). Pressing it swaps in the player right there on the page,
 * served from YouTube's cookie-free domain, so nothing is requested from
 * YouTube until the visitor asks for it. Without JavaScript the link simply
 * opens the video on YouTube.
 */

for (const link of document.querySelectorAll("a.video[data-video]")) {
  link.addEventListener("click", (event) => {
    // Leave new-tab and new-window clicks alone.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();

    const frame = document.createElement("iframe");
    frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(link.dataset.video)}?autoplay=1&rel=0`;
    frame.title = link.getAttribute("aria-label") ?? "Video";
    frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";

    const holder = document.createElement("div");
    holder.className = "video";
    holder.append(frame);
    link.replaceWith(holder);
    frame.focus();
  });
}
