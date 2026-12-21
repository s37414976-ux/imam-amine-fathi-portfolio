const gallery = document.querySelector(".reels");
const playerTemplate = document.querySelector("#player");
let current = null;

function closePlayer(restoreFocus = true) {
  if (!current) return;
  const { video, panel, card } = current;
  video.pause();
  video.removeAttribute("src");
  video.load();
  panel.remove();
  card.hidden = false;
  if (restoreFocus) card.focus({ preventScroll: true });
  current = null;
}

function playCard(card) {
  closePlayer(false);
  const panel = playerTemplate.content.firstElementChild.cloneNode(true);
  const video = panel.querySelector("video");
  video.src = card.dataset.src;
  video.poster = card.querySelector("img").src;
  video.setAttribute("aria-label", card.getAttribute("aria-label"));
  card.hidden = true;
  card.after(panel);
  current = { video, panel, card };
  panel.querySelector("button").onclick = () => closePlayer();
  video.focus({ preventScroll: true });
  // Native playback controls remain available if autoplay is blocked.
  video.play().catch(() => {});
}

gallery
  .querySelectorAll(".reel")
  .forEach((card) => (card.onclick = () => playCard(card)));
gallery.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !document.fullscreenElement) closePlayer();
});
const reveal = new IntersectionObserver((entries) => {
  if (entries.some((entry) => entry.isIntersecting)) {
    gallery.parentElement.classList.add("seen");
    reveal.disconnect();
  }
});
reveal.observe(gallery);
