import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ThemeContext } from "@rspress/core/runtime";
import {
  ThemeRoot,
  ThemeSwitch,
  type ThemeSwitchValue,
} from "@oncesaid/ui";

/** Must match Rspress's own appearance storage key. */
const APPEARANCE_KEY = "rspress-theme-appearance";

function readMode(): ThemeSwitchValue {
  try {
    const stored = window.localStorage.getItem(APPEARANCE_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    // Storage unavailable (private mode); fall back to system.
  }
  return "system";
}

function systemTheme(): "light" | "dark" {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

/**
 * Header appearance switch for the docs site: the library ThemeSwitch
 * (icon-only) driving Rspress's own theme state. Rspress stores `auto`
 * when the chosen value matches the system preference, so the mode is
 * always read back from storage after a change.
 */
export function SiteThemeSwitch() {
  const { theme, setTheme } = useContext(ThemeContext);
  const [mode, setMode] = useState<ThemeSwitchValue>("system");

  useEffect(() => {
    setMode(readMode());
    const sync = () => setMode(readMode());
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    window.addEventListener("storage", sync);
    query.addEventListener("change", sync);
    return () => {
      window.removeEventListener("storage", sync);
      query.removeEventListener("change", sync);
    };
  }, []);

  const clickOrigin = useRef<{ x: number; y: number } | null>(null);

  const transitioning = useRef(false);

  const applyTheme = useCallback(
    (next: "light" | "dark") => {
      const apply = () => flushSync(() => setTheme?.(next));
      const doc = document as Document & {
        startViewTransition?: (callback: () => void) => {
          finished: Promise<void>;
        };
      };
      const origin = clickOrigin.current;
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      if (!doc.startViewTransition || reduced || !origin || transitioning.current) {
        apply();
        return;
      }
      // Circular reveal from the clicked segment, reusing Rspress's own
      // appearance-transition CSS (the .rp-appearance-transition class
      // and --rp-vt-clip-* variables its SwitchAppearance sets).
      transitioning.current = true;
      const root = document.documentElement;
      const { innerWidth: width, innerHeight: height } = window;
      const endRadius = Math.hypot(
        Math.max(origin.x, width - origin.x + 200),
        Math.max(origin.y, height - origin.y + 200),
      );
      const diagonal = Math.hypot(width, height) / Math.SQRT2;
      root.style.setProperty(
        "--rp-vt-clip-start",
        `circle(0% at ${(origin.x / width) * 100}% ${(origin.y / height) * 100}%)`,
      );
      root.style.setProperty(
        "--rp-vt-clip-end",
        `circle(${(endRadius / diagonal) * 100}% at ${(origin.x / width) * 100}% ${(origin.y / height) * 100}%)`,
      );
      root.classList.add("rp-appearance-transition");
      const cleanup = () => {
        transitioning.current = false;
        root.classList.remove("rp-appearance-transition");
        root.style.removeProperty("--rp-vt-clip-start");
        root.style.removeProperty("--rp-vt-clip-end");
      };
      const transition = doc.startViewTransition(apply);
      transition.finished.then(cleanup, cleanup);
    },
    [setTheme],
  );

  const handleChange = useCallback(
    (next: ThemeSwitchValue) => {
      // Optimistic update so the indicator slides immediately; Rspress
      // may then store `auto` when the choice equals the system value,
      // which the delayed read-back below reflects as `system`.
      setMode(next);
      if (next === "system") {
        try {
          window.localStorage.setItem(APPEARANCE_KEY, "auto");
        } catch {
          // Ignore storage failures; applying the theme still works.
        }
        applyTheme(systemTheme());
      } else {
        applyTheme(next);
      }
      // Same-tab listeners (e.g. demos using useDocsThemeMode) do not
      // receive native storage events; dispatch one so they resync.
      window.dispatchEvent(
        new StorageEvent("storage", { key: APPEARANCE_KEY }),
      );
      window.requestAnimationFrame(() =>
        window.requestAnimationFrame(() => setMode(readMode())),
      );
    },
    [applyTheme],
  );

  return (
    <div
      style={{ display: "inline-flex" }}
      onClickCapture={(event) => {
        clickOrigin.current = { x: event.clientX, y: event.clientY };
      }}
    >
      {/* ThemeRoot normally fills the viewport (min-height: 100dvh);
          in the nav slot it must size to the control instead. */}
      <ThemeRoot
        tone="white"
        appearance={theme}
        style={{ minHeight: "auto", display: "flex", alignItems: "center" }}
      >
        <ThemeSwitch
          showLabels={false}
          value={mode}
          onValueChange={handleChange}
          aria-label="主题切换"
        />
      </ThemeRoot>
    </div>
  );
}
