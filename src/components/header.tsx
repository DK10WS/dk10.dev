import { useEffect, useState } from "react";
import type { SiteLink } from "../lib/parse-site";
import { Icon } from "./icon";

type HeaderProps = {
  brand: string;
  nav: SiteLink[];
  paused: boolean;
  onToggleMotion: () => void;
  onToggleTheme: () => void;
};

export function Header({
  brand,
  nav,
  paused,
  onToggleMotion,
  onToggleTheme,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;

    if (menuOpen) {
      root.dataset.navOpen = "true";
      delete root.dataset.headerHidden;
    } else {
      delete root.dataset.navOpen;
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    function onResize() {
      if (window.innerWidth >= 768) setMenuOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
      delete root.dataset.navOpen;
    };
  }, [menuOpen]);

  useEffect(() => {
    const root = document.documentElement;
    let lastScrollY = window.scrollY;
    let ticking = false;

    function onScroll() {
      const y = window.scrollY;
      const navOpen = root.dataset.navOpen === "true";

      if (!navOpen && y > 400 && y > lastScrollY + 4) {
        root.dataset.headerHidden = "true";
      } else if (y < lastScrollY - 4 || y <= 400) {
        delete root.dataset.headerHidden;
      }

      lastScrollY = y;
      ticking = false;
    }

    function onScrollRequest() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }

    window.addEventListener("scroll", onScrollRequest, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScrollRequest);
      delete root.dataset.headerHidden;
    };
  }, []);

  return (
    <header
      className="site-header"
      onFocus={() => delete document.documentElement.dataset.headerHidden}
    >
      <nav className="container nav" aria-label="Main">
        <a className="brand" href="#top">
          {brand}
        </a>

        <ul className="nav-links" id="nav-links">
          {nav.map((item) => (
            <li key={item.href}>
              <a href={item.href} onClick={() => setMenuOpen(false)}>
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="nav-actions">
          <button
            className="icon-btn"
            type="button"
            onClick={onToggleMotion}
            title={paused ? "Resume animations" : "Pause animations"}
            aria-pressed={paused}
          >
            <Icon name="pause" className="icon icon-pause" />
            <Icon name="play" className="icon icon-play" />
            <span className="sr-only">
              {paused ? "Resume animations" : "Pause animations"}
            </span>
          </button>

          <button
            className="icon-btn theme-toggle"
            type="button"
            onClick={onToggleTheme}
            title="Toggle theme"
          >
            <Icon name="contrast" />
            <span className="sr-only">Toggle theme</span>
          </button>

          <button
            className="icon-btn menu-toggle"
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="nav-links"
            title="Menu"
          >
            <Icon name="menu" className="icon icon-menu" />
            <Icon name="close" className="icon icon-close" />
            <span className="sr-only">Menu</span>
          </button>
        </div>
      </nav>
    </header>
  );
}
