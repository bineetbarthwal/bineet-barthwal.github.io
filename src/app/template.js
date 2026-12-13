"use client";

import { useEffect, useState } from "react";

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
}

export default function Template({ children }) {
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    let timer = null;

    if (window.__routeIsPopNav) {
      timer = window.setTimeout(() => {
        window.__routeIsPopNav = false;
      }, 0);
    } else if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }

    return () => {
      if (timer !== null) clearTimeout(timer);
    };
  }, []);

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
