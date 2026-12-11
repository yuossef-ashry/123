"use client";

import { useSyncExternalStore } from "react";

type Theme = "dark" | "light";

function current(): Theme {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function subscribe(update: () => void) {
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

/** Dark is the default; the choice is remembered per browser. */
export default function ThemeToggle({
  labelDark,
  labelLight,
  darkModeLabel,
}: {
  labelDark: string;
  labelLight: string;
  darkModeLabel: string;
}) {
  const theme = useSyncExternalStore(subscribe, current, (): Theme => "dark");

  function flip() {
    const next: Theme = current() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("pharos-theme", next);
    } catch {
      /* private mode: the session still switches */
    }
  }

  return (
    <button
      type="button"
      className="sig-theme"
      onClick={flip}
      aria-label={darkModeLabel}
      aria-pressed={theme === "dark"}
    >
      <span className="sig-theme-icon" aria-hidden="true" />
      <span>{theme === "dark" ? labelDark : labelLight}</span>
    </button>
  );
}
