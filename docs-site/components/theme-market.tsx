import { ThemeContext, withBase } from "@rspress/core/runtime";
import { useContext, useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import {
  Search,
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
  ThemeButton,
  ToggleGroup,
  type ThemeTone,
} from "@oncesaid/ui";
import { SITE_TONES } from "./site-tone";
import { ThemeCard } from "./theme-card";
import { ThemeInspector } from "./theme-gallery";
import "./theme-market.css";

type Listing = {
  tone: ThemeTone;
  scene: "工作台" | "阅读" | "生活";
  title: string;
  detail: string;
  price?: number;
};

const listings: Listing[] = [
  {
    tone: "native",
    scene: "生活",
    title: "日光手记",
    detail: "暖白画布、磨砂面板与琥珀色微光",
  },
  {
    tone: "field",
    scene: "工作台",
    title: "信号监测",
    detail: "铝灰机身、信号橙与仪表读数",
  },
  {
    tone: "cherry",
    scene: "阅读",
    title: "窗边的手稿",
    detail: "暖纸、石墨字与樱桃红批注",
  },
  {
    tone: "klein",
    scene: "阅读",
    title: "蓝色的尺度",
    detail: "纯白纸面上的克莱因蓝",
  },
  {
    tone: "xiaoyuzhou",
    scene: "生活",
    title: "周末声场",
    detail: "浅蓝底色与播客播放面板",
  },
  {
    tone: "board",
    scene: "工作台",
    title: "协作空间",
    detail: "白色画框、蓝选区与黑色操作键",
  },
  {
    tone: "ink",
    scene: "工作台",
    title: "夜间流量",
    detail: "深石墨面板与亮蓝数据",
  },
  {
    tone: "paper",
    scene: "阅读",
    title: "城市散步",
    detail: "暖白纸张与柔和的阅读层次",
  },
  {
    tone: "apple",
    scene: "生活",
    title: "晨间活动",
    detail: "通透浮层与墨色主操作",
  },
  {
    tone: "rednote",
    scene: "阅读",
    title: "街角来信",
    detail: "雪白底色与生活红",
  },
  {
    tone: "canvas",
    scene: "工作台",
    title: "项目进度",
    detail: "灰绿工作区与橙色选中标记",
  },
  {
    tone: "jike",
    scene: "生活",
    title: "今日灵感",
    detail: "品牌黄底色与清晰墨字",
  },
  {
    tone: "white",
    scene: "工作台",
    title: "工作空间",
    detail: "中性灰阶与简洁控件",
  },
];

const scenes = ["全部", "生活", "工作台", "阅读"].map((name) => ({
  value: name,
  label: name,
}));
const prices = ["全部价格", "免费", "付费"].map((name) => ({
  value: name,
  label: name,
}));

function Scene({ item }: { item: Listing }) {
  return (
    <div
      data-sink-theme=""
      data-tone={item.tone}
      data-scene={item.scene}
      className="market-scene"
      aria-hidden="true"
    >
      {item.tone === "native" ? (
        <div className="market-daylight">
          <small>日光手记</small>
          <div>17:42</div>
          <span>今日落日</span>
          <i />
        </div>
      ) : (
        <div className="market-sheet">
          <div className="market-sheet-header">
            <small>
              {item.scene === "阅读"
                ? "随笔集"
                : item.scene === "生活"
                  ? "生活记录"
                  : "本周概览"}
            </small>
            <span />
          </div>
          <strong>{item.title}</strong>
          {item.scene === "工作台" ? (
            <>
              <div className="market-metric">
                {item.tone === "field" ? "48.6" : "2,480"}{" "}
                <small>{item.tone === "field" ? "MHz" : "次访问"}</small>
              </div>
              <div className="market-bars">
                {[29, 46, 36, 61, 53, 78, 66, 90, 75, 100, 84, 94].map(
                  (height, index) => (
                    <i key={index} style={{ height: height + "%" }} />
                  ),
                )}
              </div>
            </>
          ) : item.scene === "阅读" ? (
            <div className="market-article">
              <div className="market-article-art" />
              <div className="market-lines">
                <i />
                <i />
                <i />
                <i />
              </div>
            </div>
          ) : (
            <div className="market-player">
              <div className="market-album" />
              <div className="market-track">
                <span>周六 · 08:12</span>
                <div />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ListingCard({ item }: { item: Listing }) {
  const label =
    SITE_TONES.find(({ value }) => value === item.tone)?.label ?? item.tone;
  return (
    <a className="market-card" aria-haspopup="dialog" href={"#" + item.tone}>
      <Scene item={item} />
      <div className="market-caption">
        <div className="market-meta">
          <span>{item.scene}</span>
          <span>{item.price ? "¥" + item.price : "免费"}</span>
        </div>
        <h3>
          <span>{label}</span>
          <span className="market-card-end" aria-hidden="true">
            <span
              className="market-palette"
              data-sink-theme=""
              data-tone={item.tone}
            >
              {["bg", "surface-2", "accent-tint", "accent", "ink"].map(
                (token) => (
                  <span
                    key={token}
                    style={{ backgroundColor: `var(--tile-${token})` }}
                  />
                ),
              )}
            </span>
            <ArrowUpRight size={20} />
          </span>
        </h3>
        <p>{item.detail}</p>
      </div>
    </a>
  );
}

function ThemeGallery() {
  const { theme } = useContext(ThemeContext);
  const [tone, setTone] = useState<ThemeTone>();
  const [scene, setScene] = useState("全部");
  const [price, setPrice] = useState("全部价格");
  const [query, setQuery] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const active = listings.find((item) => item.tone === tone);
  const isOpen = Boolean(active);

  useEffect(() => {
    function sync() {
      setTone(
        listings.find((item) => item.tone === window.location.hash.slice(1))
          ?.tone,
      );
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (isOpen) element.showModal();
    else element.close();
  }, [isOpen]);

  function dismiss() {
    window.history.replaceState(
      window.history.state,
      "",
      window.location.pathname + window.location.search,
    );
    setTone(undefined);
  }

  const search = query.trim().toLowerCase();
  const filtered = scene !== "全部" || price !== "全部价格" || Boolean(search);
  const visible = listings.filter(
    (item) =>
      (scene === "全部" || item.scene === scene) &&
      (price === "全部价格" || (item.price ? "付费" : "免费") === price) &&
      [item.tone, item.title, item.detail, item.scene]
        .join(" ")
        .toLowerCase()
        .includes(search),
  );
  const grid = filtered ? visible : visible.slice(2);
  const browse = active && visible.includes(active) ? visible : listings;
  const index = active ? browse.indexOf(active) : -1;
  function move(offset: number) {
    const next = browse[index + offset];
    if (!next) return;
    window.history.replaceState(window.history.state, "", "#" + next.tone);
    setTone(next.tone);
  }
  function reset() {
    setScene("全部");
    setPrice("全部价格");
    setQuery("");
  }

  return (
    <main className="market">
      <ThemeCard className="market-controls" appearance={theme}>
        <header className="market-header">
          <h1>主题市场</h1>
          <ThemeButton
            variant="secondary"
            size="sm"
            render={<a href={withBase("/theme")} />}
          >
            主题用法 <ArrowUpRight size={16} aria-hidden="true" />
          </ThemeButton>
        </header>
        <div className="market-tools">
          <ToggleGroup
            aria-label="场景分类"
            items={scenes}
            value={[scene]}
            deselectable={false}
            onValueChange={([value]) => setScene(value ?? "全部")}
          />
          <div className="market-filters">
            <div className="market-search">
              <Search
                size="sm"
                aria-label="搜索主题"
                placeholder="搜索主题"
                value={query}
                onValueChange={setQuery}
              />
            </div>
            <Select
              items={prices}
              value={price}
              onValueChange={(value) => setPrice(value ?? "全部价格")}
            >
              <SelectTrigger aria-label="价格筛选" data-size="sm">
                <SelectValue />
                <ChevronDown size={16} aria-hidden="true" />
              </SelectTrigger>
              <SelectContent>
                {prices.map(({ value, label }) => (
                  <SelectItem key={value} value={value}>
                    {label}
                    <SelectItemIndicator>
                      <Check size={16} aria-hidden="true" />
                    </SelectItemIndicator>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </ThemeCard>
      {!filtered && (
        <section className="market-featured" aria-label="精选主题">
          {listings.slice(0, 2).map((item) => (
            <ListingCard key={item.tone} item={item} />
          ))}
        </section>
      )}
      <section aria-labelledby="market-results">
        <div className="market-section-heading">
          <h2 id="market-results">{filtered ? "筛选结果" : "更多主题"}</h2>
          <span role="status">{grid.length} 套</span>
        </div>
        {grid.length ? (
          <div className="market-grid">
            {grid.map((item) => (
              <ListingCard key={item.tone} item={item} />
            ))}
          </div>
        ) : (
          <div className="market-empty">
            <p>
              {price === "付费"
                ? "暂无符合条件的付费主题"
                : "暂无符合条件的主题"}
            </p>
            <button type="button" onClick={reset}>
              清除筛选
            </button>
          </div>
        )}
      </section>

      <dialog
        ref={dialog}
        className="market-dialog"
        aria-labelledby="market-dialog-title"
        onCancel={(event) => {
          event.preventDefault();
          dismiss();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) dismiss();
        }}
      >
        {active && (
          <div className="market-dialog-content">
            <header className="market-dialog-header">
              <div>
                <h2 id="market-dialog-title">
                  {SITE_TONES.find(({ value }) => value === tone)?.label ??
                    tone}
                </h2>
                <p>{active.detail}</p>
              </div>
              <div className="market-dialog-actions">
                <button
                  type="button"
                  aria-label="上一个主题"
                  disabled={index < 1}
                  onClick={() => move(-1)}
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  aria-label="下一个主题"
                  disabled={index === browse.length - 1}
                  onClick={() => move(1)}
                >
                  <ChevronRight size={18} />
                </button>
                <button
                  type="button"
                  aria-label="关闭详情"
                  autoFocus
                  onClick={dismiss}
                >
                  <X size={20} />
                </button>
              </div>
            </header>
            <ThemeInspector tone={active.tone} />
          </div>
        )}
      </dialog>
    </main>
  );
}

export { ThemeGallery };
