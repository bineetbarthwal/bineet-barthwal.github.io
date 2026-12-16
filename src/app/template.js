"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { usePathname } from "next/navigation";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

if (typeof window !== "undefined" && !window.__routeNavListenersAttached) {
  window.__routeNavListenersAttached = true;
  window.__routeIsPopNav = false;

  window.addEventListener("popstate", () => {
    window.__routeIsPopNav = true;
  });

  document.addEventListener(
    "click",
    () => {
      window.__routeIsPopNav = false;
    },
    true
  );

  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Enter" || e.key === " ") {
        window.__routeIsPopNav = false;
      }
    },
    true
  );
}

function resetScrollToTop() {
  const lenis = window.__lenis__;
  if (lenis) {
    if (typeof lenis.stop === "function") lenis.stop();
    if (lenis.animate && typeof lenis.animate.stop === "function") {
      lenis.animate.stop();
    }
  }

  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;

  if (lenis) {
    if (typeof lenis.scrollTo === "function") {
      lenis.scrollTo(0, { immediate: true, force: true });
    }
    if (typeof lenis.reset === "function") lenis.reset();
    if (typeof lenis.resize === "function") lenis.resize();
    if (typeof lenis.start === "function") lenis.start();
  }
}

export default function Template({ children }) {
  const pathname = usePathname();
  const [settled, setSettled] = useState(false);

  useIsomorphicLayoutEffect(() => {
    let timer = null;
    let rafId = null;

    if (window.__routeIsPopNav) {
      const lenis = window.__lenis__;
      if (lenis) {
        if (typeof lenis.resize === "function") lenis.resize();
        if (typeof lenis.reset === "function") lenis.reset();
      }
      timer = window.setTimeout(() => {
        window.__routeIsPopNav = false;
      }, 0);
    } else if (!window.location.hash) {
      resetScrollToTop();
      rafId = window.requestAnimationFrame(() => {
        if (!window.__routeIsPopNav && !window.location.hash) {
          resetScrollToTop();
        }
      });
    }

    return () => {
      if (timer !== null) clearTimeout(timer);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [pathname]);

  return (
    <div
      className={settled ? undefined : "animate-page-enter"}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget && e.animationName === "pageEnter") {
          setSettled(true);
        }
      }}
    >
      {children}
    </div>
  );
}
