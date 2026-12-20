/**
 * Background shape grid.
 *
 * A fixed canvas sits behind the page. Triangles, circles, crosses and squares
 * sit on a regular grid anchored to the page (they scroll with it). The whole
 * grid is always visible, small and faint; shapes inside a small circle around
 * the cursor are enlarged and darkened, most at the cursor itself. Two slow
 * overlapping waves drift across the grid, bobbing each shape slightly, like
 * things floating on water.
 *
 * Anything with an opaque background (the intro block) hides the grid.
 */

const CELL = 26; // grid spacing, px
const RADIUS = 110; // radius of the enlarged area around the cursor, px
const BASE_SIZE = 2.6; // half-extent of a resting shape, px
const MAX_SIZE = 4.4; // half-extent of a shape right at the cursor, px
const BASE_ALPHA = 0.13;
const MAX_ALPHA = 0.4;
const COLOR = "#1d1b22"; // ink
const INK = [29, 27, 34]; // the same ink, as RGB
const TINT = [52, 58, 190]; // indigo the shapes shift toward at the cursor
const LINE_WIDTH = 0.75;
const WAVE_HEIGHT = 5; // how far a shape bobs, px
const WAVE_SWELL = 0.4; // how much a shape grows on a crest (fraction of its size)

const canvas = document.createElement("canvas");
canvas.className = "polygons";
canvas.setAttribute("aria-hidden", "true");
document.body.prepend(canvas);
const ctx = canvas.getContext("2d");

// The cursor effect needs a real cursor; the resting grid shows everywhere.
const hasCursor = window.matchMedia("(hover: hover) and (pointer: fine)");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const target = { x: 0, y: 0 };
const pos = { x: 0, y: 0 };
let intensity = 0;
let targetIntensity = 0;
let frame = 0;

function resize() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  schedule();
}

/** Adds one shape to the current path, centred on (x, y). */
function pathShape(kind, x, y, size) {
  if (kind === 0) {
    // triangle
    ctx.moveTo(x, y - size);
    ctx.lineTo(x + size * 0.92, y + size * 0.72);
    ctx.lineTo(x - size * 0.92, y + size * 0.72);
    ctx.closePath();
  } else if (kind === 1) {
    const r = size * 0.88;
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, r, 0, Math.PI * 2);
  } else if (kind === 2) {
    // cross
    const s = size * 0.78;
    ctx.moveTo(x - s, y - s);
    ctx.lineTo(x + s, y + s);
    ctx.moveTo(x + s, y - s);
    ctx.lineTo(x - s, y + s);
  } else {
    const s = size * 0.8;
    ctx.rect(x - s, y - s, s * 2, s * 2);
  }
}

/**
 * Water surface height at a page position, -1..1. Two swells travelling in
 * different directions at different speeds, so the motion never looks like a
 * single marching stripe.
 */
function swell(px, py, t) {
  return (
    0.6 * Math.sin(px * 0.011 + py * 0.017 - t * 0.9) +
    0.4 * Math.sin(px * -0.019 + py * 0.009 - t * 0.6 + 1.7)
  );
}

function draw(now) {
  frame = 0;
  const waving = !reducedMotion.matches;
  const time = (now || 0) / 1000;

  // Ease toward the cursor and toward the target strength.
  const instant = reducedMotion.matches;
  pos.x += (target.x - pos.x) * (instant ? 1 : 0.22);
  pos.y += (target.y - pos.y) * (instant ? 1 : 0.22);
  intensity += (targetIntensity - intensity) * (instant ? 1 : 0.12);

  const w = window.innerWidth;
  const h = window.innerHeight;
  const sx = window.scrollX;
  const sy = window.scrollY;
  const active = intensity > 0.01;

  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = COLOR;
  ctx.lineWidth = LINE_WIDTH;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const i0 = Math.floor(sx / CELL) - 1;
  const i1 = Math.floor((sx + w) / CELL) + 1;
  const j0 = Math.floor(sy / CELL) - 1;
  const j1 = Math.floor((sy + h) / CELL) + 1;

  // Resting shapes all share one style, so they go into a single path.
  const boosted = [];
  ctx.beginPath();
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      let x = (i + 0.5) * CELL - sx;
      let y = (j + 0.5) * CELL - sy;
      let scale = 1;
      if (waving) {
        const s = swell(x + sx, y + sy, time);
        y += s * WAVE_HEIGHT;
        x += swell(y + sy + 400, x + sx - 250, time) * WAVE_HEIGHT * 0.45;
        scale = 1 + s * WAVE_SWELL;
      }
      // Triangle, circle, cross, square repeating along each row, offset by
      // two on alternate rows so no shape sits next to itself.
      const kind = (((i + 2 * j) % 4) + 4) % 4;

      if (active) {
        const d = Math.hypot(x - pos.x, y - pos.y);
        if (d < RADIUS) {
          boosted.push(kind, x, y, 1 - d / RADIUS, scale);
          continue;
        }
      }
      pathShape(kind, x, y, BASE_SIZE * scale);
    }
  }
  ctx.globalAlpha = BASE_ALPHA;
  ctx.stroke();

  // Shapes near the cursor: bigger and darker the closer they are.
  for (let k = 0; k < boosted.length; k += 5) {
    const t = boosted[k + 3]; // 1 at the cursor, 0 at the rim
    const boost = t * t * (3 - 2 * t) * intensity; // smoothstep, no hard edge
    ctx.beginPath();
    const size = (BASE_SIZE + (MAX_SIZE - BASE_SIZE) * boost) * boosted[k + 4];
    pathShape(boosted[k], boosted[k + 1], boosted[k + 2], size);
    ctx.globalAlpha = BASE_ALPHA + (MAX_ALPHA - BASE_ALPHA) * boost;
    ctx.strokeStyle = `rgb(${INK.map((c, n) => Math.round(c + (TINT[n] - c) * boost)).join(" ")})`;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // The waves never stop; without them, animate only until things settle.
  const settled =
    !waving &&
    Math.abs(target.x - pos.x) < 0.1 &&
    Math.abs(target.y - pos.y) < 0.1 &&
    Math.abs(targetIntensity - intensity) < 0.005;
  if (!settled) schedule();
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(draw);
}

window.addEventListener("pointermove", (e) => {
  if (!hasCursor.matches || e.pointerType !== "mouse") return;
  target.x = e.clientX;
  target.y = e.clientY;
  if (intensity < 0.01) {
    // First appearance: start at the cursor instead of sliding in from a corner.
    pos.x = target.x;
    pos.y = target.y;
  }
  targetIntensity = 1;
  schedule();
});

function release() {
  targetIntensity = 0;
  schedule();
}

document.documentElement.addEventListener("pointerleave", release);
window.addEventListener("blur", release);
window.addEventListener("scroll", schedule, { passive: true });
window.addEventListener("resize", resize);
resize();
