"use client"

import { useEffect, useRef } from "react"
import { useLanguage } from "./language"
import { VideoCard } from "./video-preview"
import type { PortfolioVideo } from "@/lib/video-utils"

/** Sideways strip of videos: drag, scroll or use the arrows. */
export function VideoTrack({ videos }: { videos: PortfolioVideo[] }) {
  const { t } = useLanguage()
  const track = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = track.current
    if (!el) return
    const update = () => {
      const max = el.scrollWidth - el.clientWidth
      const p = max > 0 ? el.scrollLeft / max : 1
      if (bar.current) bar.current.style.transform = `scaleX(${Math.max(.06, p).toFixed(4)})`
    }
    let drag: { x: number; left: number } | null = null, moved = false
    const down = (e: PointerEvent) => { if (e.pointerType !== "mouse" || e.button !== 0) return; drag = { x: e.clientX, left: el.scrollLeft }; moved = false }
    const move = (e: PointerEvent) => {
      if (!drag) return
      const dx = e.clientX - drag.x
      if (!moved && Math.abs(dx) > 5) { moved = true; el.classList.add("dragging"); el.setPointerCapture(e.pointerId) }
      if (moved) el.scrollLeft = drag.left - dx
    }
    const up = () => { drag = null; requestAnimationFrame(() => el.classList.remove("dragging")) }
    const click = (e: MouseEvent) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false } }
    el.addEventListener("scroll", update, { passive: true })
    el.addEventListener("pointerdown", down)
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerup", up)
    el.addEventListener("pointercancel", up)
    el.addEventListener("click", click, true)
    window.addEventListener("resize", update)
    update()
    return () => {
      el.removeEventListener("scroll", update)
      el.removeEventListener("pointerdown", down)
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerup", up)
      el.removeEventListener("pointercancel", up)
      el.removeEventListener("click", click, true)
      window.removeEventListener("resize", update)
    }
  }, [])

  const scroll = (dir: number) => track.current?.scrollBy({ left: dir * track.current.clientWidth * .8, behavior: "smooth" })
  return <div className="track-wrap rv">
    <div className="track-bar">
      <span className="track-count"><b>{videos.length}</b> video · {t("geser atau seret", "scroll or drag")}</span>
      <span className="track-progress" aria-hidden="true"><i ref={bar}/></span>
      <span className="track-ctrl">
        <button type="button" className="round-btn" onClick={() => scroll(-1)} aria-label={t("Geser ke kiri", "Scroll left")}>←</button>
        <button type="button" className="round-btn" onClick={() => scroll(1)} aria-label={t("Geser ke kanan", "Scroll right")}>→</button>
      </span>
    </div>
    <div className="track" ref={track} tabIndex={0} aria-label={t("Daftar video, geser ke samping", "Video list, scroll sideways")}>
      {videos.map((video, i) => <VideoCard key={video.url} video={video} index={i}/>)}
    </div>
  </div>
}
