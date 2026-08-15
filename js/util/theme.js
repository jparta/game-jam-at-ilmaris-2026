// Site-wide black/white theme. Toggled by the always-visible button in the
// bottom-left corner. CSS variables (--bg/--fg) handle borders/backgrounds
// automatically via the .inverted class on <html>, but canvas drawing is
// baked pixels, not CSS — anything drawn on a canvas must re-read fg()/bg()
// and redraw itself on "themechange".

const EVENT = "themechange";

export function isInverted() {
  return document.documentElement.classList.contains("inverted");
}

export function fg() {
  return isInverted() ? "#ffffff" : "#000000";
}

export function bg() {
  return isInverted() ? "#000000" : "#ffffff";
}

export function toggleTheme() {
  document.documentElement.classList.toggle("inverted");
  window.dispatchEvent(new Event(EVENT));
}

// Returns an unsubscribe function.
export function onThemeChange(cb) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}
