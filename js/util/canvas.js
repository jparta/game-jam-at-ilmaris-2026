// Sets a canvas's backing store to match devicePixelRatio so drawing stays
// crisp on HiDPI displays. Returns a 2D context pre-scaled so all drawing
// code can keep using CSS pixel coordinates.
//
// `applyStyle` writes the display size onto the element as inline px. Pass
// false when a stylesheet owns the element's size — an inline width would
// otherwise beat the stylesheet and over-constrain an absolutely
// positioned canvas, pinning it to one corner instead of filling its box.
export function hiDPICanvas(canvas, cssWidth, cssHeight, applyStyle = true) {
  const dpr = window.devicePixelRatio || 1;
  if (applyStyle) {
    canvas.style.width = cssWidth + "px";
    canvas.style.height = cssHeight + "px";
  }
  canvas.width = Math.round(cssWidth * dpr);
  canvas.height = Math.round(cssHeight * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}
