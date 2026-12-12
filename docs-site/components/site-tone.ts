import { useEffect, useState } from "react";
import type { ThemeTone } from "@oncesaid/ui";

/** localStorage key holding the docs site's global tone choice. */
export const SITE_TONE_KEY = "oncesaid-theme-tone";

/** Same-document change event (storage events only fire in other tabs). */
export const SITE_TONE_EVENT = "oncesaid:theme-tone";

export const SITE_TONES: Array<{
  value: ThemeTone;
  label: string;
  short: string;
  /** Accent color shown as the switch dot. */
  swatch: string;
}> = [
  { value: "white", label: "White", short: "白", swatch: "#353535" },
  { value: "paper", label: "Paper", short: "纸", swatch: "#1d4ed8" },
  { value: "ink", label: "Ink", short: "墨", swatch: "#60a5fa" },
  { value: "klein", label: "Klein", short: "克莱因", swatch: "#002fa7" },
  { value: "apple", label: "Apple", short: "Apple", swatch: "#111114" },
  { value: "field", label: "Field", short: "场", swatch: "#f05a24" },
  { value: "canvas", label: "Canvas", short: "画布", swatch: "#e8765e" },
  { value: "rednote", label: "RedNote", short: "红", swatch: "#e6193c" },
  { value: "jike", label: "Jike", short: "即", swatch: "#ffe411" },
  { value: "xiaoyuzhou", label: "Xiaoyuzhou", short: "宇宙", swatch: "#25aee5" },
  { value: "cherry", label: "Cherry", short: "樱", swatch: "#dd4c4f" },
  { value: "board", label: "Board", short: "板", swatch: "#0d99ff" },
  { value: "native", label: "Native", short: "原生", swatch: "#f2c97a" },
];

const TONE_VALUES = new Set(SITE_TONES.map((tone) => tone.value));

/** The stored global tone, defaulting to white. Safe during SSR. */
export function readSiteTone(): ThemeTone {
  if (typeof window === "undefined") return "white";
  try {
    const stored = window.localStorage.getItem(SITE_TONE_KEY);
    if (stored && TONE_VALUES.has(stored as ThemeTone)) {
      return stored as ThemeTone;
    }
  } catch {
    // Storage unavailable (private mode); fall back to white.
  }
  return "white";
}

/**
 * Persist the global tone and notify listeners in this document
 * (demo shells) and other tabs/frames (storage event). Only library
 * components follow the tone; the Rspress chrome palette is unchanged.
 */
export function writeSiteTone(tone: ThemeTone) {
  try {
    window.localStorage.setItem(SITE_TONE_KEY, tone);
  } catch {
    // Storage unavailable; the events below still apply to this document.
  }
  window.dispatchEvent(
    new CustomEvent(SITE_TONE_EVENT, { detail: tone }),
  );
  window.dispatchEvent(
    new StorageEvent("storage", { key: SITE_TONE_KEY }),
  );
}

/** The docs site's global tone, synced with the header switcher. */
export function useSiteTone(): ThemeTone {
  const [tone, setTone] = useState<ThemeTone>("white");

  useEffect(() => {
    const sync = () => setTone(readSiteTone());
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(SITE_TONE_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(SITE_TONE_EVENT, sync);
    };
  }, []);

  return tone;
}
