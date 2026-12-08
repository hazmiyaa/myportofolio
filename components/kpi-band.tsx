import type { ReactNode } from "react"

/** Row of big numbers that count up when they scroll into view. */
export function KpiBand({ items, label }: { items: { value: number; suffix?: string; label: ReactNode }[]; label: string }) {
  return <section className={`kpi-band cols-${items.length} rv`} aria-label={label} style={{ "--kpi-cols": items.length } as React.CSSProperties}>
    {items.map((item, i) => <div className="kpi-tile" key={i}>
      <span className="n"><span data-count={item.value}>{item.value}</span>{item.suffix}</span>
      <span className="l">{item.label}</span>
    </div>)}
  </section>
}
