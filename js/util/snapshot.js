// Persists a per-experience thumbnail image (a data URL) across reloads,
// so a played experience's last state replaces its index-count-block
// thumbnail. Best-effort: storage can throw (quota, privacy mode) and
// that should never break the site.

const PREFIX = "jam:snapshot:";

export function saveSnapshot(id, dataUrl) {
  try {
    localStorage.setItem(PREFIX + id, dataUrl);
  } catch (e) {
    // ignore
  }
}

export function loadSnapshot(id) {
  try {
    return localStorage.getItem(PREFIX + id);
  } catch (e) {
    return null;
  }
}
