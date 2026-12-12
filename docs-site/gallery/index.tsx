"use client"

import { useEffect, useState } from "react"
import { Link } from "@rspress/core/theme"
import { ArrowUpRight } from "lucide-react"
import { Input, ThemeButton, type ThemeAppearance } from "@oncesaid/ui"
import { useSiteTone } from "../components/site-tone"
import { ThemeCard } from "../components/theme-card"
import { GALLERY_GROUPS } from "./previews"
import "../../demos/demo.css"
import "./gallery.css"

function readAppearance(): ThemeAppearance {
  const root = document.documentElement
  const explicit = root.classList.contains("dark")
    ? "dark"
    : root.classList.contains("light")
      ? "light"
      : ""
  if (explicit === "dark" || explicit === "light") return explicit
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

/** Follows the docs color mode. */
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
      attributeFilter: ["class"],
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

export function ComponentGallery() {
  const appearance = useDocsAppearance()
  const tone = useSiteTone()
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("")
  const search = query.trim().toLowerCase()
  const groups = GALLERY_GROUPS
    .filter((group) => !category || group.label === category)
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        `${item.name} ${item.slug} ${item.description}`
          .toLowerCase()
          .includes(search)
      ),
    }))
    .filter((group) => group.items.length > 0)
  const count = groups.reduce((total, group) => total + group.items.length, 0)

  return (
    <ThemeCard
      className="ui-gallery rp-not-doc"
      data-example="components/gallery"
      tone={tone}
      appearance={appearance}
    >
      <div className="ui-gallery__filters">
        <div className="ui-gallery__search">
          <Input
            aria-label="搜索组件"
            placeholder="搜索组件名称或说明…"
            value={query}
            onValueChange={setQuery}
            clearable
          />
        </div>
        <div className="ui-gallery__categories" role="group" aria-label="组件分类">
          {["", ...GALLERY_GROUPS.map((group) => group.label)].map((label) => (
            <ThemeButton
              key={label}
              size="sm"
              variant={category === label ? "primary" : "ghost"}
              aria-pressed={category === label}
              onClick={() => setCategory(label)}
            >
              {label || "全部"}
            </ThemeButton>
          ))}
        </div>
        <div className="ui-gallery__results">
          <span role="status">共 {count} 个组件</span>
          {query || category ? (
            <ThemeButton
              size="sm"
              variant="ghost"
              onClick={() => {
                setQuery("")
                setCategory("")
              }}
            >
              重置筛选
            </ThemeButton>
          ) : null}
        </div>
      </div>
      {count === 0 ? (
        <div className="ui-gallery__empty">
          <p>没有找到匹配的组件</p>
          <p>试试其他关键词，或重置筛选查看全部组件。</p>
        </div>
      ) : null}
      {groups.map((group) => (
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
