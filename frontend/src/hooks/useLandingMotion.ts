import { useEffect, useRef } from "react";

export function useParallax(factor = 0.22, maxScale = 1.07) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (!ref.current) return;
        const y = window.scrollY;
        if (y > window.innerHeight * 1.4) return;
        const scale = 1 + Math.min(y / 6000, maxScale - 1);
        ref.current.style.transform = `translateY(${y * factor}px) scale(${scale.toFixed(4)})`;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [factor, maxScale]);

  return ref;
}
