import { useEffect } from "react";

/**
 * Preserves the window scroll position per named view in sessionStorage.
 * Restores it when the view mounts/changes; saves continuously (rAF-throttled)
 * while the user scrolls. Enables "navigate away and come back" continuity,
 * including browser Back/Forward.
 */
export function useSessionScroll(key: string) {
  useEffect(() => {
    const storageKey = `ogx_scroll_${key}`;

    const saved = parseInt(sessionStorage.getItem(storageKey) || "", 10);
    const raf = requestAnimationFrame(() => {
      window.scrollTo(0, Number.isNaN(saved) ? 0 : saved);
    });

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        try {
          sessionStorage.setItem(storageKey, String(window.scrollY));
        } catch {
          // ignore quota failures
        }
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [key]);
}

/** Clear all stored scroll positions (e.g. on sign-out) to avoid stale restores. */
export function clearSessionScroll() {
  try {
    Object.keys(sessionStorage)
      .filter((k) => k.startsWith("ogx_scroll_"))
      .forEach((k) => sessionStorage.removeItem(k));
  } catch {
    // ignore
  }
}
