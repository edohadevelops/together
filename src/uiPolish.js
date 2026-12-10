// Small global helpers that improve the feel of scrollable tab strips on every screen.
// No React changes needed: they work through event delegation.
const STRIPS = ".desktop-nav, .pill-scroll, .ba-nav, .genre-scroll";

// 1) Mouse wheel scrolls a tab strip sideways instead of doing nothing.
document.addEventListener("wheel", (e) => {
  const el = e.target.closest?.(STRIPS);
  if (!el || el.scrollWidth <= el.clientWidth) return;
  if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
  el.scrollLeft += e.deltaY;
  e.preventDefault();
}, { passive: false });

// 2) Tapping a tab slides it to the middle so its neighbours are visible.
document.addEventListener("click", (e) => {
  const b = e.target.closest?.(STRIPS.split(",").map(s => s.trim() + " > button, " + s.trim() + " button").join(","));
  if (b) b.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
});

// 3) Show a soft fade on whichever edge has more tabs hidden beyond it.
function updateFades() {
  document.querySelectorAll(STRIPS).forEach((el) => {
    const more = el.scrollWidth > el.clientWidth + 4;
    const r = more && el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    const l = more && el.scrollLeft > 4;
    if (el.dataset.fadeR !== String(r)) el.dataset.fadeR = String(r);
    if (el.dataset.fadeL !== String(l)) el.dataset.fadeL = String(l);
  });
}
document.addEventListener("scroll", updateFades, true);
window.addEventListener("resize", updateFades);
setInterval(updateFades, 700);
