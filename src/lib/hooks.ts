import { useEffect, useState } from "react";
import type { Theme } from "./parse-site";

function currentTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function useTheme(themeColor: Record<Theme, string>) {
  const [theme, setTheme] = useState<Theme>(currentTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;

    try {
      localStorage.setItem("theme", theme);
    } catch {
      // Storage can be unavailable; the theme still changes for this visit.
    }

    document
      .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
      .forEach((meta) => {
        meta.content = themeColor[theme];
      });
  }, [theme, themeColor]);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    setTheme(next);
  }

  return { theme, toggleTheme };
}

export function useMotion() {
  const [paused, setPaused] = useState(
    () => document.documentElement.dataset.motionPaused === "true",
  );

  useEffect(() => {
    const root = document.documentElement;

    if (paused) {
      root.dataset.motionPaused = "true";
    } else {
      delete root.dataset.motionPaused;
    }

    try {
      localStorage.setItem("motion", paused ? "paused" : "running");
    } catch {
      // Storage can be unavailable; the preference still holds for this visit.
    }
  }, [paused]);

  return { paused, toggleMotion: () => setPaused((value) => !value) };
}

export function useReveal() {
  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));

    if (!("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-inview"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-inview");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -8% 0px" },
    );

    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);
}
