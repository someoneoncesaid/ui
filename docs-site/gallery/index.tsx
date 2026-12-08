"use client"

import { useEffect, useState } from "react"
import { Link } from "@rspress/core/theme"
import { ArrowUpRight } from "lucide-react"
import { ThemeCard, type ThemeAppearance } from "@oncesaid/ui"
import { GALLERY_GROUPS } from "./previews"
import "./gallery.css"

function readAppearance(): ThemeAppearance {
  const root = document.documentElement
  const explicit =
    root.dataset.theme ||
    root.dataset.prefersColor ||
    (root.classList.contains("dark")
      ? "dark"
      : root.classList.contains("light")
        ? "light"
        : "")
  if (explicit === "dark" || explicit === "light") return explicit
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

/** Follows the docs color mode, whether it comes from dumi or Rspress. */
function useDocsAppearance() {
  const [appearance, setAppearance] = useState<ThemeAppearance | undefined>(
    undefined
  )

  useEffect(() => {
    const root = document.documentElement
    const update = () => setAppearance(readAppearance())
    update()
    const observer = new MutationObserver(update)
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "data-prefers-color"],
    })
    const media = matchMedia("(prefers-color-scheme: dark)")
    media.addEventListener("change", update)
    return () => {
      observer.disconnect()
      media.removeEventListener("change", update)
    }
  }, [])

  return appearance
}

/**
 * A card grid of live component previews. Each preview is inert: the card
 * itself links to the component page, where the demo is interactive.
 *
 * `data-example` puts the previews inside the demo style scope, which is
 * where several component stylesheets live.
 */
export function ComponentGallery() {
  const appearance = useDocsAppearance()

  return (
    <ThemeCard
      className="ui-gallery rp-not-doc"
      data-example="components/gallery"
      appearance={appearance}
    >
      {GALLERY_GROUPS.map((group) => (
        <section className="ui-gallery__group" key={group.label}>
          <h2 className="ui-gallery__group-title">{group.label}</h2>
          <div className="ui-gallery__grid">
            {group.items.map((item) => {
              const Preview = item.Preview
              return (
                <div
                  className={`ui-gallery__card${item.wide ? " ui-gallery__card--wide" : ""}`}
                  key={item.slug}
                >
                  <div
                    className={`ui-gallery__stage${item.tall ? " ui-gallery__stage--tall" : ""}`}
                  >
                    <div
                      className="ui-gallery__preview"
                      data-example={item.example}
                    >
                      <Preview />
                    </div>
                  </div>
                  <Link
                    className="ui-gallery__meta"
                    href={`/components/${item.slug}`}
                    aria-label={`查看 ${item.name} 组件`}
                  >
                    <div className="ui-gallery__meta-text">
                      <span className="ui-gallery__name">{item.name}</span>
                      <span className="ui-gallery__desc">
                        {item.description}
                      </span>
                    </div>
                    <ArrowUpRight
                      className="ui-gallery__arrow"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              )
            })}
          </div>
        </section>
      ))}
    </ThemeCard>
  )
}
