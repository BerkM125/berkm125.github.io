/**
 * Equal-sized timeline entries.
 *
 * On screens with a cursor, each entry becomes a hover box, and every box has
 * the same height: the natural height of the reference entry (marked with
 * data-tl-reference). Entries that would be taller get their description
 * clamped to fewer lines, or dropped, until they fit. An entry marked
 * data-tl-grow is exempt: it keeps its full text and may be taller.
 *
 * The box styling itself lives in style.css under `.tl.is-uniform`.
 */

const list = document.querySelector(".tl");
const reference = list?.querySelector("[data-tl-reference]");
const boxed = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 42.01rem)");
const MAX_LINES = 4;

function fit() {
  if (!list || !reference) return;

  // Back to natural layout before measuring.
  list.classList.remove("is-uniform");
  const items = [...list.querySelectorAll(".tl-item")];
  for (const item of items) {
    const desc = item.querySelector(".tl-desc");
    if (desc) {
      desc.hidden = false;
      desc.style.removeProperty("--lines");
      desc.classList.remove("is-clamped");
    }
  }
  if (!boxed.matches) return;

  const height = reference.offsetHeight;
  for (const item of items) {
    const desc = item.querySelector(".tl-desc");
    // Entries marked data-tl-grow keep their full text and grow downward.
    if (item === reference || item.hasAttribute("data-tl-grow")) continue;
    if (!desc || item.offsetHeight <= height) continue;

    // Too tall: try progressively fewer lines of description, then none.
    desc.classList.add("is-clamped");
    let lines = MAX_LINES;
    for (; lines > 0; lines--) {
      desc.style.setProperty("--lines", lines);
      if (item.offsetHeight <= height) break;
    }
    if (lines === 0) desc.hidden = true;
  }

  list.style.setProperty("--tl-h", `${height}px`);
  list.classList.add("is-uniform");
}

let queued = 0;
function queueFit() {
  cancelAnimationFrame(queued);
  queued = requestAnimationFrame(fit);
}

window.addEventListener("resize", queueFit);
boxed.addEventListener("change", queueFit);
window.addEventListener("load", fit); // logos have their sizes by now
document.fonts?.ready.then(fit);
fit();
