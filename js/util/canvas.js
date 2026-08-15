// Sets a canvas's backing store to match devicePixelRatio so drawing stays
// crisp on HiDPI displays, while keeping its CSS (display) size fixed.
// Returns a 2D context pre-scaled so all drawing code can keep using CSS
// pixel coordinates.
export function hiDPICanvas(canvas, cssWidth, cssHeight) {
  const dpr = window.devicePixelRatio || 1;
  canvas.style.width = cssWidth + "px";
  canvas.style.height = cssHeight + "px";
  canvas.width = Math.round(cssWidth * dpr);
  canvas.height = Math.round(cssHeight * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}
