// Motion preference: an explicit choice (saved in localStorage) wins over the OS reduced-motion setting.
export const MOTION_KEY = "hz-motion"
export const MOTION_EVENT = "hz-motionchange"

export function motionReduced() {
  return typeof document !== "undefined" && document.documentElement.classList.contains("motion-reduced")
}

export function setMotion(next: "full" | "reduced") {
  try { localStorage.setItem(MOTION_KEY, next) } catch { /* private mode */ }
  const root = document.documentElement
  root.classList.toggle("motion-reduced", next === "reduced")
  root.classList.toggle("motion-ok", next === "full")
  root.classList.remove("motion-fail")
  window.dispatchEvent(new Event(MOTION_EVENT))
}

/** MediaQueryList-like view of the preference so render loops can follow it. */
export function motionPreference() {
  return {
    get matches() { return motionReduced() },
    addEventListener(_type: "change", fn: () => void) { window.addEventListener(MOTION_EVENT, fn) },
    removeEventListener(_type: "change", fn: () => void) { window.removeEventListener(MOTION_EVENT, fn) },
  }
}
