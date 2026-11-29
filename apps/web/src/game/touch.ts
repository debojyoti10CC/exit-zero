// Touch input for phones (Solana Seeker and other mobile browsers).
// The on-screen controls write here; the game scene reads it every frame.

export const isTouchDevice = (() => {
  try {
    return window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window || navigator.maxTouchPoints > 0;
  } catch {
    return false;
  }
})();

export interface TouchActions {
  special: () => void;
  dodge: () => void;
  interact: () => void;
  potion: () => void;
  menu: () => void;
}

export const touch = {
  /** Analog stick vector, magnitude 0..1. */
  mx: 0,
  my: 0,
  /** Attack button held. */
  attack: false,
  /** Bound by the active game scene. */
  actions: null as TouchActions | null,
};

/** Fullscreen + landscape lock on phones. Must run inside a tap handler. */
export function enterMobileFullscreen() {
  if (!isTouchDevice || document.fullscreenElement || (document as any).webkitFullscreenElement) return;
  const el = document.documentElement as any;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  try {
    const p = req?.call(el, { navigationUI: "hide" });
    Promise.resolve(p)
      .then(() => (screen.orientation as any)?.lock?.("landscape"))
      .catch(() => {});
  } catch {
    /* not supported */
  }
}
