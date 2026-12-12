import { useContext, useState } from "react";
import { ThemeContext } from "@rspress/core/runtime";
import { Popover, ThemeRoot } from "@oncesaid/ui";
import { Check, ChevronDown } from "lucide-react";
import {
  SITE_TONES,
  useSiteTone,
  writeSiteTone,
} from "../../components/site-tone";

/**
 * Header tone dropdown for the docs site: a compact select-like trigger
 * (current tone's swatch + name) opening a list of the five tones. The
 * choice is stored site-wide (see components/site-tone.ts) and recolors
 * library components only; the Rspress chrome keeps its own palette.
 */
export function SiteToneSwitch() {
  const { theme } = useContext(ThemeContext);
  const tone = useSiteTone();
  const [open, setOpen] = useState(false);
  const current =
    SITE_TONES.find((item) => item.value === tone) ?? SITE_TONES[0];

  return (
    <ThemeRoot
      tone={tone}
      appearance={theme}
      style={{ minHeight: "auto", display: "flex", alignItems: "center" }}
    >
      <div className="site-tone-switch">
        <Popover
          open={open}
          onOpenChange={(next) => setOpen(next)}
          trigger={
            <span className="site-tone-trigger-inner">
              <span
                className="site-tone-switch__dot"
                style={{ background: current.swatch }}
                aria-hidden="true"
              />
              <span className="site-tone-trigger-label">{current.label}</span>
              <ChevronDown size={14} aria-hidden="true" />
            </span>
          }
        >
          <div className="site-tone-menu" role="listbox" aria-label="主题色调">
            {SITE_TONES.map((item) => (
              <button
                key={item.value}
                type="button"
                role="option"
                aria-selected={tone === item.value}
                className="site-tone-menu__item"
                data-checked={tone === item.value || undefined}
                onClick={() => {
                  writeSiteTone(item.value);
                  setOpen(false);
                }}
              >
                <span
                  className="site-tone-switch__dot"
                  style={{ background: item.swatch }}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
                <Check
                  className="site-tone-menu__check"
                  size={14}
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        </Popover>
      </div>
    </ThemeRoot>
  );
}
