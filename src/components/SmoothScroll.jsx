"use client";
import { useEffect } from "react";

export default function SmoothScroll() {
  useEffect(() => {
    let cancelled = false;
    let lenisInstance = null;
    let rafId = null;

    const initLenis = () => {
      if (cancelled || !window.Lenis || lenisInstance) return;

      lenisInstance = new window.Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.5,
      });

      window.__lenis__ = lenisInstance;

      const raf = (time) => {
        if (cancelled) return;
        lenisInstance.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    };

    if (window.Lenis) {
      initLenis();
    } else {
      const existingScript = document.querySelector('script[data-lenis-script="1"]');
      if (existingScript) {
        existingScript.addEventListener("load", initLenis);
      } else {
        const script = document.createElement("script");
        script.src = "https://unpkg.com/lenis@1.1.20/dist/lenis.min.js";
        script.async = true;
        script.setAttribute("data-lenis-script", "1");
        script.addEventListener("load", initLenis);
        document.head.appendChild(script);
      }

      return () => {
        cancelled = true;
        const scriptEl = document.querySelector('script[data-lenis-script="1"]');
        if (scriptEl) scriptEl.removeEventListener("load", initLenis);
        if (rafId) cancelAnimationFrame(rafId);
        if (lenisInstance) {
          if (window.__lenis__ === lenisInstance) delete window.__lenis__;
          lenisInstance.destroy();
        }
      };
    }

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (lenisInstance) {
        if (window.__lenis__ === lenisInstance) delete window.__lenis__;
        lenisInstance.destroy();
      }
    };
  }, []);

  return null;
}
