"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import { useLanguage } from "./language"
import { VideoDialog } from "./video-preview"
import { damp } from "./site-motion"
import { MOTION_EVENT, motionReduced } from "@/lib/motion-pref"
import type { PortfolioVideo } from "@/lib/video-utils"

export type OrbitItem = {
  kind: "video" | "game"
  title: string
  label: string
  image: string
  accent: string // "r, g, b"
  video?: PortfolioVideo
  url?: string
}

/** Cards orbit slowly on an ellipse. Hover holds them, click brings a card forward, click again opens it. */
export function CardOrbit({ items }: { items: OrbitItem[] }) {
  const { t } = useLanguage()
  const stage = useRef<HTMLDivElement>(null)
  const go = useRef<(i: number) => void>(() => {})
  const moved = useRef(false)
  const frontRef = useRef(0)
  const [front, setFront] = useState(0)
  const [flat, setFlat] = useState(false)
  const [playing, setPlaying] = useState<PortfolioVideo | null>(null)

  // flat list on small screens and in reduced motion
  useEffect(() => {
    const mq = matchMedia("(max-width: 720px)")
    const sync = () => setFlat(mq.matches || motionReduced())
    sync()
    mq.addEventListener("change", sync)
    window.addEventListener(MOTION_EVENT, sync)
    return () => { mq.removeEventListener("change", sync); window.removeEventListener(MOTION_EVENT, sync) }
  }, [])

  useEffect(() => {
    const el = stage.current
    if (!el || flat) return
    const cards = [...el.querySelectorAll<HTMLElement>(".orbit-card")]
    const n = cards.length, step = 360 / n
    let angle = 0, target: number | null = null, hover = false, visible = true
    let rx = 400, ry = 60, raf = 0, last = performance.now()
    let drag: { x: number; a: number; id: number } | null = null

    const measure = () => { rx = Math.min(el.clientWidth * .4, 500); ry = Math.min(el.clientHeight * .1, 64) }
    measure()
    function render() {
      let best = 0, bestZ = -2
      cards.forEach((c, i) => {
        const a = (angle + i * step) * Math.PI / 180
        const z = Math.cos(a), depth = (z + 1) / 2
        const x = Math.sin(a) * rx, y = -(1 - depth) * ry
        c.style.transform = `translate3d(-50%,-50%,0) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${(z * 160).toFixed(1)}px) rotateY(${(-Math.sin(a) * 22).toFixed(2)}deg) scale(${(.7 + .3 * depth).toFixed(3)})`
        c.style.zIndex = String(Math.round(depth * 100))
        c.style.setProperty("--shade", ((1 - depth) * .72).toFixed(3))
        if (z > bestZ) { bestZ = z; best = i }
      })
      if (best !== frontRef.current) { frontRef.current = best; setFront(best) }
    }
    function tick(now: number) {
      const dt = Math.min(.05, (now - last) / 1000)
      last = now
      if (target !== null) {
        angle += (target - angle) * damp(.12, dt)
        if (Math.abs(target - angle) < .05) { angle = target; target = null }
      } else if (!hover && !drag) angle -= 7 * dt
      render()
      raf = visible ? requestAnimationFrame(tick) : 0
    }
    const start = () => { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(tick) } }
    go.current = (i: number) => {
      const base = -i * step
      target = base + Math.round((angle - base) / 360) * 360
      start()
    }
    const nearest = () => {
      let best = 0, bestZ = -2
      for (let i = 0; i < n; i++) { const z = Math.cos((angle + i * step) * Math.PI / 180); if (z > bestZ) { bestZ = z; best = i } }
      return best
    }
    const enter = () => { hover = true }
    const leave = () => { hover = false; cards.forEach(c => c.style.setProperty("--glare", ".3")) }
    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return
      drag = { x: e.clientX, a: angle, id: e.pointerId }
      moved.current = false
      target = null
    }
    const move = (e: PointerEvent) => {
      const card = (e.target as Element).closest<HTMLElement>(".orbit-card")
      if (card) {
        const r = card.getBoundingClientRect()
        card.style.setProperty("--gx", `${((e.clientX - r.left) / r.width * 100).toFixed(1)}%`)
        card.style.setProperty("--gy", `${((e.clientY - r.top) / r.height * 100).toFixed(1)}%`)
        card.style.setProperty("--glare", ".75")
      }
      if (!drag || e.pointerId !== drag.id) return
      const dx = e.clientX - drag.x
      if (Math.abs(dx) > 6 && !moved.current) { moved.current = true; el.setPointerCapture(e.pointerId); el.classList.add("dragging") }
      if (moved.current) angle = drag.a + dx * .28
    }
    const up = () => {
      if (!drag) return
      drag = null
      el.classList.remove("dragging")
      if (moved.current) go.current(nearest())
    }
    const key = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
      e.preventDefault()
      go.current((frontRef.current + (e.key === "ArrowRight" ? 1 : -1) + n) % n)
    }
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; start() })
    io.observe(el)
    const ro = new ResizeObserver(() => { measure(); render() })
    ro.observe(el)
    el.addEventListener("pointerenter", enter)
    el.addEventListener("pointerleave", leave)
    el.addEventListener("pointerdown", down)
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerup", up)
    el.addEventListener("pointercancel", up)
    el.addEventListener("keydown", key)
    render()
    start()
    return () => {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect()
      el.removeEventListener("pointerenter", enter)
      el.removeEventListener("pointerleave", leave)
      el.removeEventListener("pointerdown", down)
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerup", up)
      el.removeEventListener("pointercancel", up)
      el.removeEventListener("keydown", key)
      cards.forEach(c => { c.style.transform = ""; c.style.zIndex = ""; c.style.removeProperty("--shade") })
      go.current = () => {}
    }
  }, [flat, items.length])

  function open(item: OrbitItem) {
    if (item.video) setPlaying(item.video)
    else if (item.url) window.open(item.url, "_blank", "noopener,noreferrer")
  }
  function activate(i: number) {
    if (moved.current) { moved.current = false; return }
    if (flat || i === frontRef.current) open(items[i])
    else go.current(i)
  }

  return <>
    <div className={flat ? "orbit flat" : "orbit"} ref={stage} role="group" aria-roledescription={t("galeri berputar", "rotating gallery")}
      aria-label={t("Karya pilihan. Gunakan panah kiri dan kanan untuk memutar.", "Selected work. Use the left and right arrows to turn it.")}>
      {items.map((item, i) => <button type="button" key={item.title + i} className={i === front && !flat ? "orbit-card front" : "orbit-card"}
        style={{ "--accent-rgb": item.accent } as CSSProperties} onClick={() => activate(i)}
        aria-label={`${item.kind === "video" ? "Video" : "Roblox"}: ${item.title}. ${i === front || flat ? t("Buka", "Open") : t("Tampilkan kartu ini", "Bring this card forward")}`}>
        <span className="oc-face">
          <span className="oc-art"><img src={item.image} alt="" loading="lazy" draggable={false}/></span>
          <span className="oc-num">{String(i + 1).padStart(2, "0")}</span>
          <span className="oc-kind">{item.kind === "video" ? "Video" : "Roblox"}</span>
          <span className="oc-body"><span className="oc-label">{item.label}</span><strong>{item.title}</strong>
            <span className="oc-cta">{item.kind === "video" ? t("Putar video", "Play video") : t("Buka game", "Open game")} →</span></span>
        </span>
      </button>)}
    </div>
    {!flat && <div className="orbit-dots" role="group" aria-label={t("Pilih kartu", "Choose a card")}>
      {items.map((item, i) => <button type="button" key={i} aria-pressed={i === front} onClick={() => go.current(i)} aria-label={item.title}>{String(i + 1).padStart(2, "0")}</button>)}
    </div>}
    <VideoDialog video={playing} onClose={() => setPlaying(null)}/>
  </>
}
