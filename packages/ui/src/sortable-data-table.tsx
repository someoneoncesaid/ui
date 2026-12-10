"use client"

import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode
} from "react"
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  type Transition,
  type Variants
} from "motion/react"
import { Checkbox, CheckboxIndicator } from "./checkbox"
import { ArrowUpIcon, CheckIcon, MinusIcon } from "./icons"

export type SortDirection = "asc" | "desc"
export type SortState = { key: string; direction: SortDirection }

export type DataColumn<T> = {
  /** 列的唯一键，对应行数据的字段名。 */
  key: string
  /** 列标题。 */
  label: string
  /** 是否可排序，默认 true。 */
  sortable?: boolean
  /** 自定义单元格渲染。 */
  render?: (value: unknown, row: T) => ReactNode
  /** 右对齐并使用等宽数字。所有值都是数字时自动启用。 */
  numeric?: boolean
  /** 水平对齐。end 时标题与内容靠右对齐，排序箭头移到标题左侧，适合操作列等尾部列。 */
  align?: "start" | "end"
  /** 固定列。start 固定在左侧、end 固定在右侧，横向滚动时保持可见，同侧可固定多列；启用选择列时选择列会一起固定在左侧。窄屏折叠布局下自动取消固定。 */
  fixed?: "start" | "end"
  /** 固定宽度，如 120 或 "20%"。其余列在首次渲染后测量并锁定，避免排序时列宽跳动。 */
  width?: number | string
}

export type SortableDataTableProps<T extends Record<string, unknown>> = {
  /** 行数据。 */
  rows: T[]
  /** 列定义。 */
  columns: DataColumn<T>[]
  /** 行唯一键的字段名，或从行数据生成键的函数。 */
  rowKey: keyof T | ((row: T) => string)
  /** 表格的无障碍名称（视觉隐藏的 caption）。 */
  caption?: string
  /** 空态时显示的文字。 */
  emptyMessage?: string
  /** 受控排序状态。 */
  sort?: SortState | null
  /** 未受控时的初始排序。 */
  defaultSort?: SortState
  /** 排序变化时触发。 */
  onSortChange?: (sort: SortState) => void
  /** 显示选择列：行点击选择、Shift 范围选择与底部计数清除行。 */
  selectable?: boolean
  /** 受控的选中行键。 */
  selectedKeys?: string[]
  /** 未受控时的初始选中行键。 */
  defaultSelectedKeys?: string[]
  /** 选中行变化时触发。 */
  onSelectionChange?: (keys: string[]) => void
  /** 禁止选择的行键：对应行置灰，复选框禁用，且不参与行点击、Shift 范围选择与全选。 */
  disabledKeys?: string[]
  /** 计数行里的名词，用法如 "6 projects"。 */
  itemName?: { one: string; other: string }
  /** 透传到最外层容器。 */
  className?: string
}

const collator = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: "base"
})
const isEmpty = (value: unknown) => value == null || value === ""
const comparable = (value: unknown) =>
  value instanceof Date ? value.getTime() : value
const blur = (px: number) => `blur(${px}px)`

const enterTransition: Transition = {
  duration: 0.24,
  ease: [0.16, 1, 0.3, 1]
}
const leaveTransition: Transition = {
  duration: 0.16,
  ease: [0.22, 1, 0.36, 1]
}
const instantTransition: Transition = { duration: 0.12 }
const layoutSpring: Transition = {
  type: "spring",
  visualDuration: 0.4,
  bounce: 0
}
const snappySpring: Transition = {
  type: "spring",
  visualDuration: 0.3,
  bounce: 0
}
const morphSpring: Transition = {
  type: "spring",
  visualDuration: 0.4,
  bounce: 0
}

/** Changing text rises in from the side it is moving toward and lifts away on the other. */
const riseVariants: Variants = {
  enter: (direction: number) => ({
    opacity: 0,
    y: `${0.3 * direction}em`,
    filter: blur(2)
  }),
  shown: { opacity: 1, y: "0em", filter: blur(0), transition: enterTransition },
  gone: (direction: number) => ({
    opacity: 0,
    y: `${-0.3 * direction}em`,
    filter: blur(1),
    transition: leaveTransition
  })
}
/** Reduced motion keeps the same properties as rise (no travel, no blur). */
const fadeVariants: Variants = {
  enter: { opacity: 0, y: "0em", filter: blur(0) },
  shown: {
    opacity: 1,
    y: "0em",
    filter: blur(0),
    transition: instantTransition
  },
  gone: {
    opacity: 0,
    y: "0em",
    filter: blur(0),
    transition: instantTransition
  }
}

/** Text that changes in place. The slot eases to the new width, so the words beside it never jump. */
function Swap({
  value,
  direction,
  reduced,
  className
}: {
  value: string
  direction: number
  reduced: boolean
  className?: string
}) {
  const inner = useRef<HTMLSpanElement>(null)
  const width = useMotionValue<number | "auto">("auto")
  useLayoutEffect(() => {
    const node = inner.current
    if (!node) return
    let settled = false
    const measure = () => {
      const next = node.getBoundingClientRect().width
      if (settled && !reduced) animate(width, next, morphSpring)
      else width.jump(next)
      settled = true
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [reduced, width])
  return (
    <motion.span
      data-slot="data-table-swap"
      className={className}
      style={{ width }}
    >
      <span ref={inner} data-slot="data-table-swap-inner">
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          <motion.span
            key={value}
            data-slot="data-table-swap-text"
            custom={direction}
            variants={reduced ? fadeVariants : riseVariants}
            initial="enter"
            animate="shown"
            exit="gone"
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </span>
    </motion.span>
  )
}

/** The arrow fades in where a column becomes sorted and flips on a spring when the direction changes. */
function SortGlyph({
  active,
  descending,
  reduced
}: {
  active: boolean
  descending: boolean
  reduced: boolean
}) {
  const rotate = useMotionValue(descending ? 180 : 0)
  const seen = useRef({ active, hiddenAt: -Infinity })
  useLayoutEffect(() => {
    const state = seen.current
    if (active) {
      const visible = state.active || performance.now() - state.hiddenAt < 160
      if (visible && !reduced)
        animate(rotate, descending ? 180 : 0, snappySpring)
      else rotate.jump(descending ? 180 : 0)
    } else if (state.active) state.hiddenAt = performance.now()
    state.active = active
  }, [active, descending, reduced, rotate])
  const transition: Transition = reduced
    ? instantTransition
    : active
      ? {
          opacity: enterTransition,
          filter: enterTransition,
          scale: snappySpring
        }
      : { duration: 0.12, ease: [0.22, 1, 0.36, 1] }
  return (
    <span data-slot="data-table-sort-icon" aria-hidden="true">
      <span data-slot="data-table-sort-hint">
        <ArrowUpIcon />
      </span>
      <motion.span
        data-slot="data-table-sort-arrow"
        style={{ rotate }}
        initial={false}
        animate={
          active
            ? { opacity: 1, scale: 1, filter: blur(0) }
            : { opacity: 0, scale: 0.6, filter: blur(1) }
        }
        transition={transition}
      >
        <ArrowUpIcon />
      </motion.span>
    </span>
  )
}

type SelectBoxProps = {
  checked: boolean | "indeterminate"
  label: string
  nav: "head" | "row"
  mixed?: boolean
  disabled?: boolean
  onToggle: (extend: boolean) => void
}

/** Row and header checkboxes reuse the library Checkbox, keeping its 44px hit area and selection fill. */
function SelectBox({ checked, label, nav, mixed, disabled, onToggle }: SelectBoxProps) {
  const shift = useRef(false)
  return (
    <span
      data-slot="data-table-select-hit"
      onClickCapture={(event) => {
        shift.current = event.shiftKey
      }}
    >
      <Checkbox
        aria-label={label}
        data-nav={nav}
        checked={checked}
        disabled={disabled}
        onCheckedChange={() => onToggle(shift.current)}
      >
        {mixed ? (
          <CheckboxIndicator keepMounted>
            {(state) => (state.indeterminate ? <MinusIcon /> : <CheckIcon />)}
          </CheckboxIndicator>
        ) : undefined}
      </Checkbox>
    </span>
  )
}

export function SortableDataTable<T extends Record<string, unknown>>({
  rows,
  columns,
  rowKey,
  caption = "Data table",
  emptyMessage = "No rows to show",
  sort: sortProp,
  defaultSort,
  onSortChange,
  selectable = false,
  selectedKeys,
  defaultSelectedKeys,
  onSelectionChange,
  disabledKeys,
  itemName = { one: "row", other: "rows" },
  className
}: SortableDataTableProps<T>) {
  const reduced = useReducedMotion() ?? false
  const tableRef = useRef<HTMLTableElement>(null)
  const anchor = useRef<string | null>(null)
  const [internalSort, setInternalSort] = useState<SortState | null>(
    defaultSort ?? null
  )
  const sort = sortProp !== undefined ? sortProp : internalSort
  const [announcement, setAnnouncement] = useState("")
  const [internalSelection, setInternalSelection] = useState<string[]>(
    defaultSelectedKeys ?? []
  )
  const selection = useMemo(
    () => new Set(selectedKeys ?? internalSelection),
    [internalSelection, selectedKeys]
  )

  const sortedRows = useMemo(() => {
    if (!sort) return rows
    return rows
      .map((row, index) => ({ row, index }))
      .sort((a, b) => {
        const left = comparable(a.row[sort.key])
        const right = comparable(b.row[sort.key])
        if (isEmpty(left) || isEmpty(right))
          return isEmpty(left) === isEmpty(right)
            ? a.index - b.index
            : isEmpty(left)
              ? 1
              : -1
        const result =
          typeof left === "number" && typeof right === "number"
            ? left - right
            : collator.compare(String(left), String(right))
        return (sort.direction === "asc" ? result : -result) || a.index - b.index
      })
      .map((entry) => entry.row)
  }, [rows, sort])

  const numeric = useMemo(
    () =>
      new Set(
        columns
          .filter(
            (column) =>
              column.numeric ??
              (rows.some((row) => typeof row[column.key] === "number") &&
                rows.every(
                  (row) =>
                    typeof row[column.key] === "number" ||
                    isEmpty(row[column.key])
                ))
          )
          .map((column) => column.key)
      ),
    [columns, rows]
  )
  const getRowKey = (row: T) =>
    String(typeof rowKey === "function" ? rowKey(row) : row[rowKey])
  const keys = sortedRows.map(getRowKey)
  const order = keys.join("\u0000")
  const disabledKeySet = useMemo(
    () => new Set(disabledKeys ?? []),
    [disabledKeys]
  )
  const enabledKeys = keys.filter((key) => !disabledKeySet.has(key))
  const selectedCount = keys.filter((key) => selection.has(key)).length
  const selectedEnabledCount = enabledKeys.filter((key) =>
    selection.has(key)
  ).length
  const allSelected =
    enabledKeys.length > 0 && selectedEnabledCount === enabledKeys.length

  const signature = [
    selectable ? "select" : "",
    ...columns.map((column) => column.key)
  ].join("\u0000")
  const [locked, setLocked] = useState<{
    signature: string
    widths: Record<string, number>
  } | null>(null)
  const widths = locked?.signature === signature ? locked.widths : null
  useLayoutEffect(() => {
    const table = tableRef.current
    if (!table || widths) return
    const measure = () => {
      const total = table.getBoundingClientRect().width
      if (!total || getComputedStyle(table).display !== "table") return false
      const next: Record<string, number> = {}
      table
        .querySelectorAll<HTMLElement>("thead th[data-key]")
        .forEach((cell) => {
          next[cell.dataset.key ?? ""] =
            (cell.getBoundingClientRect().width / total) * 100
        })
      setLocked({ signature, widths: next })
      return true
    }
    if (measure()) return
    const observer = new ResizeObserver(() => {
      if (measure()) observer.disconnect()
    })
    observer.observe(table)
    return () => observer.disconnect()
  }, [signature, widths])

  const [band, setBand] = useState<{ left: number; width: number } | null>(
    null
  )
  const seenSort = useRef(false)
  useLayoutEffect(() => {
    const table = tableRef.current
    const key = sort?.key
    const update = () => {
      const cell = key
        ? table?.querySelector<HTMLElement>(
            `thead th[data-key="${CSS.escape(key)}"]`
          )
        : null
      setBand((current) =>
        !cell
          ? null
          : current?.left === cell.offsetLeft &&
              current.width === cell.offsetWidth
            ? current
            : { left: cell.offsetLeft, width: cell.offsetWidth }
      )
    }
    update()
    if (!table || !key) return
    const cell = table.querySelector<HTMLElement>(
      `thead th[data-key="${CSS.escape(key)}"]`
    )
    const strip = cell?.parentElement
    if (
      cell &&
      strip &&
      strip.scrollWidth > strip.clientWidth &&
      getComputedStyle(table).display !== "table"
    ) {
      const bounds = strip.getBoundingClientRect()
      const target = cell.getBoundingClientRect()
      const inset = 8
      const start =
        Math.max(
          bounds.left,
          strip
            .querySelector("th:not([data-key])")
            ?.getBoundingClientRect().right ?? bounds.left
        ) + inset
      const shift =
        target.right > bounds.right - inset
          ? target.right - bounds.right + inset
          : target.left < start
            ? target.left - start
            : 0
      if (shift)
        strip.scrollTo({
          left: strip.scrollLeft + shift,
          behavior: reduced || !seenSort.current ? "auto" : "smooth"
        })
    }
    seenSort.current = true
    const observer = new ResizeObserver(update)
    observer.observe(table)
    return () => observer.disconnect()
  }, [reduced, sort?.key, widths])

  // Fixed columns stick at the offset where they naturally sit, so any number of
  // columns can pin to the same edge. Measured in px because column widths vary.
  const fixedSignature =
    columns.map((column) => `${column.key}:${column.fixed ?? ""}`).join("\u0000") +
    (selectable ? "\u0000select" : "")
  const hasFixedStart = columns.some((column) => column.fixed === "start")
  const [fixedOffsets, setFixedOffsets] = useState<Record<string, number>>({})
  useLayoutEffect(() => {
    const table = tableRef.current
    if (!table || !columns.some((column) => column.fixed)) return
    const measure = () => {
      if (getComputedStyle(table).display !== "table") return false
      const rtl = getComputedStyle(table).direction === "rtl"
      // Sum column widths instead of reading offsetLeft: a stuck cell's offsetLeft
      // already includes its sticky displacement, which would corrupt the inset.
      const cells = [...table.querySelectorAll<HTMLElement>("thead th")]
      const total = cells.reduce((sum, cell) => sum + cell.offsetWidth, 0)
      if (!total) return false
      const next: Record<string, number> = {}
      let left = 0
      cells.forEach((cell) => {
        const key = cell.dataset.fixedKey
        if (key) {
          const startInset = rtl
            ? total - (left + cell.offsetWidth)
            : left
          const endInset = rtl
            ? left
            : total - (left + cell.offsetWidth)
          next[key] = cell.dataset.fixed === "start" ? startInset : endInset
        }
        left += cell.offsetWidth
      })
      setFixedOffsets((previous) => {
        const entries = Object.entries(next)
        if (
          entries.length === Object.keys(previous).length &&
          entries.every(([name, value]) => previous[name] === value)
        )
          return previous
        return next
      })
      return true
    }
    measure()
    const observer = new ResizeObserver(() => measure())
    observer.observe(table)
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fixedSignature, widths])

  function fixedStyle(
    key: string,
    side: "start" | "end" | undefined
  ): CSSProperties | undefined {
    if (!side) return undefined
    const value = fixedOffsets[key]
    if (value === undefined) return undefined
    return side === "start"
      ? { insetInlineStart: value }
      : { insetInlineEnd: value }
  }

  const shownCount = selectedCount || keys.length
  const noun = selectedCount
    ? "selected"
    : keys.length === 1
      ? itemName.one
      : itemName.other
  const [lastCount, setLastCount] = useState(shownCount)
  const [countDirection, setCountDirection] = useState(1)
  if (shownCount !== lastCount) {
    setLastCount(shownCount)
    setCountDirection(shownCount > lastCount ? 1 : -1)
  }

  function sortBy(column: DataColumn<T>) {
    const next: SortState = {
      key: column.key,
      direction: sort?.key === column.key && sort.direction === "asc" ? "desc" : "asc"
    }
    if (sortProp === undefined) setInternalSort(next)
    onSortChange?.(next)
    setAnnouncement(
      `Sorted by ${column.label}, ${next.direction === "asc" ? "ascending" : "descending"}`
    )
  }

  function commit(next: Set<string>) {
    const list = keys.filter((key) => next.has(key))
    if (selectedKeys === undefined) setInternalSelection(list)
    onSelectionChange?.(list)
    setAnnouncement(
      list.length ? `${list.length} of ${keys.length} selected` : "Selection cleared"
    )
  }

  function toggleRow(key: string, extend: boolean) {
    if (disabledKeySet.has(key)) return
    const next = new Set(selection)
    const checked = !selection.has(key)
    const from = extend && anchor.current ? keys.indexOf(anchor.current) : -1
    const to = keys.indexOf(key)
    ;(from < 0 ? [key] : keys.slice(Math.min(from, to), Math.max(from, to) + 1)).forEach(
      (item) => {
        if (disabledKeySet.has(item)) return
        if (checked) next.add(item)
        else next.delete(item)
      }
    )
    anchor.current = key
    commit(next)
  }

  function focusSelectAll() {
    tableRef.current
      ?.closest("[data-slot='sortable-data-table']")
      ?.querySelector<HTMLElement>("[data-select-all] [data-nav='head']")
      ?.focus()
  }

  function clearSelection() {
    commit(new Set())
    focusSelectAll()
  }

  function onRowClick(event: ReactMouseEvent<HTMLTableRowElement>, key: string) {
    if (
      !selectable ||
      disabledKeySet.has(key) ||
      (event.target as HTMLElement).closest(
        "a, button, input, label, select, textarea, [role='button'], [contenteditable='true']"
      ) ||
      window.getSelection()?.toString()
    )
      return
    toggleRow(key, event.shiftKey)
    event.currentTarget
      .querySelector<HTMLElement>("[data-nav='row']")
      ?.focus({ preventScroll: true })
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement
    if (event.key === "Escape" && selectedCount) {
      event.preventDefault()
      event.stopPropagation()
      if (target.dataset.clear !== undefined) clearSelection()
      else commit(new Set())
      return
    }
    const nav = target.dataset.nav
    if (!nav) return
    const list = (name: string) =>
      [
        ...event.currentTarget.querySelectorAll<HTMLElement>(
          `[data-nav="${name}"]`
        )
      ].filter(
        (el) => !(el instanceof HTMLButtonElement && el.disabled)
      )
    const items = list(nav)
    const index = items.indexOf(target)
    const selectAllElement = event.currentTarget.querySelector<HTMLElement>(
      "[data-select-all] [data-nav='head']"
    )
    const selectAll =
      selectAllElement instanceof HTMLButtonElement &&
      selectAllElement.disabled
        ? null
        : selectAllElement
    const steps: Record<string, [HTMLElement[], number]> =
      nav === "head"
        ? {
            ArrowRight: [items, index + 1],
            ArrowLeft: [items, index - 1],
            Home: [items, 0],
            End: [items, items.length - 1],
            ...(selectAll
              ? { ArrowDown: [list("row"), 0] as [HTMLElement[], number] }
              : {})
          }
        : {
            ArrowDown: [items, index + 1],
            ArrowUp:
              index === 0 && selectAll
                ? [[selectAll], 0]
                : [items, index - 1],
            Home: [items, 0],
            End: [items, items.length - 1]
          }
    const step = steps[event.key]
    const next = step?.[0][step[1]]
    if (!next) return
    event.preventDefault()
    next.focus()
  }

  return (
    <div
      data-slot="sortable-data-table"
      data-selectable={selectable || undefined}
      className={className}
      onKeyDown={onKeyDown}
    >
      <div data-slot="data-table-scroller">
        {band ? (
          <span
            data-slot="data-table-band"
            style={{ left: band.left, width: band.width }}
            aria-hidden="true"
          />
        ) : null}
        <table
          ref={tableRef}
          data-slot="data-table"
          data-fixed={widths ? "" : undefined}
          data-selectable={selectable || undefined}
        >
          <caption data-slot="data-table-caption">{caption}</caption>
          <colgroup>
            {selectable ? <col data-slot="data-table-select-col" /> : null}
            {columns.map((column, index) => (
              <col
                key={column.key}
                style={{
                  width:
                    column.width !== undefined
                      ? typeof column.width === "number"
                        ? `${column.width}px`
                        : column.width
                      : widths && index > 0
                        ? `${widths[column.key]}%`
                        : undefined
                }}
              />
            ))}
          </colgroup>
          <thead>
            <tr>
              {selectable ? (
                <th
                  scope="col"
                  data-slot="data-table-select-cell"
                  data-select-all=""
                  data-fixed={hasFixedStart ? "start" : undefined}
                  data-fixed-key={hasFixedStart ? "__select" : undefined}
                  style={fixedStyle("__select", "start")}
                >
                  <SelectBox
                    checked={
                      allSelected
                        ? true
                        : selectedEnabledCount > 0
                          ? "indeterminate"
                          : false
                    }
                    mixed
                    disabled={enabledKeys.length === 0}
                    label="Select all rows"
                    nav="head"
                    onToggle={() =>
                      commit(
                        allSelected
                          ? new Set(
                              [...selection].filter((key) =>
                                disabledKeySet.has(key)
                              )
                            )
                          : new Set([...selection, ...enabledKeys])
                      )
                    }
                  />
                </th>
              ) : null}
              {columns.map((column, index) => {
                const active = sort?.key === column.key
                const sortable = column.sortable !== false
                return (
                  <th
                    key={column.key}
                    scope="col"
                    data-key={column.key}
                    data-primary={index === 0 || undefined}
                    data-sorted={active || undefined}
                    data-numeric={numeric.has(column.key) || undefined}
                    data-align={column.align}
                    data-fixed={column.fixed}
                    data-fixed-key={column.key}
                    style={fixedStyle(column.key, column.fixed)}
                    data-sortable={sortable || undefined}
                    aria-sort={
                      !sortable
                        ? undefined
                        : active
                          ? sort.direction === "asc"
                            ? "ascending"
                            : "descending"
                          : "none"
                    }
                  >
                    {sortable ? (
                      <button
                        data-slot="data-table-sort-button"
                        data-nav="head"
                        type="button"
                        onClick={() => sortBy(column)}
                        aria-label={`Sort by ${column.label}${
                          active
                            ? `, currently ${sort.direction === "asc" ? "ascending" : "descending"}`
                            : ""
                        }`}
                      >
                        <span data-slot="data-table-sort-inner">
                          <span>{column.label}</span>
                          <SortGlyph
                            active={active}
                            descending={active && sort.direction === "desc"}
                            reduced={reduced}
                          />
                        </span>
                      </button>
                    ) : (
                      column.label
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {sortedRows.length ? (
              sortedRows.map((row, index) => {
                const key = keys[index]!
                const selected = selectable && selection.has(key)
                const disabled = selectable && disabledKeySet.has(key)
                return (
                  <motion.tr
                    key={key}
                    layout={reduced ? false : "position"}
                    layoutDependency={order}
                    transition={layoutSpring}
                    data-selected={selected || undefined}
                    data-disabled={disabled || undefined}
                    onClick={(event) => onRowClick(event, key)}
                    onMouseDown={(event) => {
                      if (selectable && event.shiftKey) event.preventDefault()
                    }}
                  >
                    {selectable ? (
                      <td
                        data-slot="data-table-select-cell"
                        data-fixed={hasFixedStart ? "start" : undefined}
                        style={fixedStyle("__select", "start")}
                      >
                        <SelectBox
                          checked={selected}
                          disabled={disabled}
                          label={`Select ${String(row[columns[0]?.key as string] ?? key)}`}
                          nav="row"
                          onToggle={(extend) => toggleRow(key, extend)}
                        />
                      </td>
                    ) : null}
                    {columns.map((column, columnIndex) => (
                      <td
                        key={column.key}
                        data-label={column.label}
                        data-primary={columnIndex === 0 || undefined}
                        data-sorted={sort?.key === column.key || undefined}
                        data-numeric={numeric.has(column.key) || undefined}
                        data-align={column.align}
                        data-fixed={column.fixed}
                        style={fixedStyle(column.key, column.fixed)}
                      >
                        {column.render
                          ? column.render(row[column.key], row)
                          : String(row[column.key] ?? "–")}
                      </td>
                    ))}
                  </motion.tr>
                )
              })
            ) : (
              <tr>
                <td
                  data-slot="data-table-empty"
                  colSpan={columns.length + (selectable ? 1 : 0)}
                >
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {selectable ? (
        <div data-slot="data-table-footer">
          <span data-slot="visually-hidden">
            {shownCount} {noun}
          </span>
          <span
            data-slot="data-table-count"
            data-active={selectedCount > 0 || undefined}
            aria-hidden="true"
          >
            <Swap
              className="data-table-number"
              value={String(shownCount)}
              direction={countDirection}
              reduced={reduced}
            />
            <Swap
              value={noun}
              direction={selectedCount ? 1 : -1}
              reduced={reduced}
            />
          </span>
          <AnimatePresence initial={false}>
            {selectedCount ? (
              <motion.button
                key="clear"
                type="button"
                data-slot="data-table-clear"
                data-clear=""
                onClick={clearSelection}
                initial={
                  reduced
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.96, filter: blur(2) }
                }
                animate={{ opacity: 1, scale: 1, filter: blur(0) }}
                exit={
                  reduced
                    ? { opacity: 0, transition: instantTransition }
                    : {
                        opacity: 0,
                        scale: 0.98,
                        filter: blur(1),
                        transition: leaveTransition
                      }
                }
                transition={reduced ? instantTransition : enterTransition}
                whileTap={
                  reduced
                    ? undefined
                    : { scale: 0.97, transition: { duration: 0.12 } }
                }
              >
                Clear selection
              </motion.button>
            ) : null}
          </AnimatePresence>
        </div>
      ) : null}
      <p data-slot="visually-hidden" role="status">
        {announcement}
      </p>
    </div>
  )
}

export default SortableDataTable
