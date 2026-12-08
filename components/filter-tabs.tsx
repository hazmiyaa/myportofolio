"use client"

import { useCallback, useEffect, useLayoutEffect, useRef } from "react"

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect

/** Segmented control with a sliding pill under the active option. */
export function FilterTabs<T extends string>({ options, value, onChange, label }: {
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  label: string
}) {
  const box = useRef<HTMLDivElement>(null)
  const pill = useRef<HTMLSpanElement>(null)
  const placed = useRef(false)
  const place = useCallback(() => {
    const active = box.current?.querySelector<HTMLElement>("button[aria-pressed=true]")
    const bar = pill.current
    if (!active || !bar) return
    if (!placed.current) bar.style.transition = "none"
    bar.style.width = `${active.offsetWidth}px`
    bar.style.transform = `translateX(${active.offsetLeft}px)`
    if (!placed.current) { void bar.offsetWidth; bar.style.transition = ""; placed.current = true }
  }, [])
  useIsoLayoutEffect(place, [value, options, place])
  useEffect(() => {
    window.addEventListener("resize", place)
    document.fonts?.ready.then(place)
    return () => window.removeEventListener("resize", place)
  }, [place])
  return <div className="seg" role="group" aria-label={label} ref={box}>
    <span className="seg-pill" ref={pill} aria-hidden="true"/>
    {options.map(o => <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.label}</button>)}
  </div>
}
