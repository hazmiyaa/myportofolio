"use client"

/* Motion layer — one rhythm for the whole site.
 * Enter = expo-out, exit ≈ 60–70% of enter, stagger 60ms, transform/opacity only.
 * Full motion is always on (see lib/motion-boot.ts). */

import { useEffect } from "react"
import { usePathname } from "next/navigation"
import { MOTION_EVENT, motionReduced } from "@/lib/motion-pref"

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
// frame-rate independent lerp factor: `k` = fraction per 60fps frame
export const damp = (k: number, dt: number) => 1 - Math.pow(1 - k, Math.max(0, dt) * 60)
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t))
const finePointer = () => matchMedia("(hover: hover) and (pointer: fine)").matches

/** Page-independent: scroll progress, topbar state, inertial wheel scroll. */
function startGlobalMotion() {
  const root = document.documentElement
  root.classList.add("motion-ready")

  const progress = document.createElement("div")
  progress.className = "scroll-progress"
  progress.setAttribute("aria-hidden", "true")
  document.body.prepend(progress)
  const topbar = document.querySelector<HTMLElement>(".topbar")
  const sizeObserver = topbar ? new ResizeObserver(() => root.style.setProperty("--topbar-h", `${topbar.offsetHeight}px`)) : null
  if (topbar) sizeObserver?.observe(topbar)

  let ticking = false
  function runScroll() {
    ticking = false
    const y = window.scrollY
    const max = Math.max(1, root.scrollHeight - window.innerHeight)
    progress.style.transform = `scaleX(${clamp(y / max, 0, 1).toFixed(4)})`
    topbar?.classList.toggle("scrolled", y > 8)
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(runScroll) } }
  window.addEventListener("scroll", onScroll, { passive: true })
  runScroll()

  /* inertial wheel scroll (Lenis-style) */
  const SS = { target: 0, current: 0, raf: 0, last: 0, setting: false }
  const maxScroll = () => Math.max(0, root.scrollHeight - window.innerHeight)
  const locked = () => document.body.hasAttribute("data-scroll-locked") || getComputedStyle(document.body).overflow === "hidden"
  function canNativeScroll(el: Element | null, dy: number) {
    for (let n = el; n && n !== document.body && n !== root; n = n.parentElement) {
      if (n.getAttribute("role") === "dialog") return true
      const oy = getComputedStyle(n).overflowY
      if ((oy === "auto" || oy === "scroll") && n.scrollHeight > n.clientHeight + 1) {
        if (dy > 0 && n.scrollTop + n.clientHeight < n.scrollHeight - 1) return true
        if (dy < 0 && n.scrollTop > 0) return true
      }
    }
    return false
  }
  function loop(now: number) {
    const dt = Math.min(.05, (now - SS.last) / 1000 || .016)
    SS.last = now
    SS.current += (SS.target - SS.current) * damp(.1, dt)
    if (Math.abs(SS.target - SS.current) < .4) SS.current = SS.target
    SS.setting = true
    window.scrollTo({ top: SS.current, behavior: "instant" as ScrollBehavior })
    SS.setting = false
    SS.raf = SS.current === SS.target ? 0 : requestAnimationFrame(loop)
  }
  function onWheel(e: WheelEvent) {
    if (motionReduced() || e.ctrlKey || e.defaultPrevented || locked()) return
    let dy = e.deltaY
    if (e.deltaMode === 1) dy *= 16; else if (e.deltaMode === 2) dy *= window.innerHeight
    if (Math.abs(e.deltaX) > Math.abs(dy)) return
    if (canNativeScroll(e.target as Element, dy)) return
    e.preventDefault()
    if (!SS.raf) SS.current = SS.target = window.scrollY
    SS.target = clamp(SS.target + dy, 0, maxScroll())
    if (!SS.raf) { SS.last = performance.now(); SS.raf = requestAnimationFrame(loop) }
  }
  function sync() { if (!SS.setting && !SS.raf) SS.current = SS.target = window.scrollY }
  function stop(e: Event) {
    if (e.type === "keydown" && !["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes((e as KeyboardEvent).key)) return
    if (SS.raf) { cancelAnimationFrame(SS.raf); SS.raf = 0; SS.current = SS.target = window.scrollY }
  }
  const interrupts = ["mousedown", "keydown", "touchstart"]
  if (finePointer()) {
    window.addEventListener("wheel", onWheel, { passive: false })
    window.addEventListener("scroll", sync, { passive: true })
    interrupts.forEach(t => window.addEventListener(t, stop, { passive: true }))
  }

  return () => {
    window.removeEventListener("scroll", onScroll)
    window.removeEventListener("wheel", onWheel)
    window.removeEventListener("scroll", sync)
    interrupts.forEach(t => window.removeEventListener(t, stop))
    if (SS.raf) cancelAnimationFrame(SS.raf)
    sizeObserver?.disconnect()
    progress.remove()
  }
}

/** Per page: scroll reveal (incl. items added later by filters), count-up numbers, spring tilt. */
function startPageMotion() {
  const full = () => !motionReduced()

  /* reveal */
  const seen = new WeakSet<Element>()
  const revealIO = new IntersectionObserver(entries => {
    let k = 0
    entries.filter(e => e.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
      .forEach(e => {
        const el = e.target as HTMLElement
        if (!el.style.getPropertyValue("--rv-i")) el.style.setProperty("--rv-i", String(Math.min(k++, 10)))
        el.classList.add("in")
        revealIO.unobserve(el)
        setTimeout(() => el.classList.add("rv-done"), 1500)
      })
  }, { rootMargin: "0px 0px -6% 0px", threshold: .06 })

  /* count-up */
  const countIO = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return
    const el = e.target as HTMLElement
    countIO.unobserve(el)
    const to = Number(el.dataset.count)
    if (!full() || !Number.isFinite(to)) { el.textContent = String(to); return }
    const start = performance.now(), dur = 1500
    const step = (now: number) => {
      const t = clamp((now - start) / dur, 0, 1)
      el.textContent = String(Math.round(to * easeOutExpo(t)))
      if (t < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }), { threshold: .4 })

  /* spring tilt: each tilted element eases toward its pointer target every frame */
  type Tilt = { rx: number; ry: number; tx: number; ty: number }
  const tilts = new Map<HTMLElement, Tilt>()
  let tiltRaf = 0, tiltLast = 0
  function tiltLoop(now: number) {
    const dt = Math.min(.05, (now - tiltLast) / 1000 || .016)
    tiltLast = now
    let busy = false
    tilts.forEach((s, el) => {
      const f = damp(.14, dt)
      s.rx += (s.tx - s.rx) * f
      s.ry += (s.ty - s.ry) * f
      if (Math.abs(s.tx - s.rx) + Math.abs(s.ty - s.ry) > .01) busy = true
      else { s.rx = s.tx; s.ry = s.ty }
      el.style.transform = s.rx === 0 && s.ry === 0 ? "" : `perspective(900px) rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg)`
    })
    tiltRaf = busy ? requestAnimationFrame(tiltLoop) : 0
  }
  const kick = () => { if (!tiltRaf) { tiltLast = performance.now(); tiltRaf = requestAnimationFrame(tiltLoop) } }
  function onTiltMove(e: PointerEvent) {
    if (!full()) return
    const el = e.currentTarget as HTMLElement
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height
    const s = tilts.get(el)!
    s.tx = (.5 - py) * 7
    s.ty = (px - .5) * 9
    el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`)
    el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`)
    kick()
  }
  function onTiltLeave(e: PointerEvent) {
    const s = tilts.get(e.currentTarget as HTMLElement)
    if (s) { s.tx = 0; s.ty = 0; kick() }
  }

  const scan = () => {
    const vh = window.innerHeight
    let first = 0
    const revealOn = document.documentElement.classList.contains("motion-ok")
    document.querySelectorAll<HTMLElement>(".rv").forEach(el => {
      if (seen.has(el)) return
      seen.add(el)
      if (!revealOn || el.classList.contains("in")) { el.classList.add("in"); return }
      const r = el.getBoundingClientRect()
      if (r.top < vh && r.bottom > 0) el.style.setProperty("--rv-i", String(Math.min(first++, 12)))
      revealIO.observe(el)
    })
    document.querySelectorAll<HTMLElement>("[data-count]").forEach(el => {
      if (seen.has(el)) return
      seen.add(el)
      if (full()) el.textContent = "0"
      countIO.observe(el)
    })
    if (finePointer()) document.querySelectorAll<HTMLElement>("[data-tilt]").forEach(el => {
      if (tilts.has(el)) return
      tilts.set(el, { rx: 0, ry: 0, tx: 0, ty: 0 })
      el.addEventListener("pointermove", onTiltMove)
      el.addEventListener("pointerleave", onTiltLeave)
    })
  }
  scan()
  let pending = 0
  const mo = new MutationObserver(() => { if (!pending) pending = requestAnimationFrame(() => { pending = 0; scan() }) })
  mo.observe(document.body, { childList: true, subtree: true })

  return () => {
    revealIO.disconnect(); countIO.disconnect(); mo.disconnect()
    cancelAnimationFrame(pending); cancelAnimationFrame(tiltRaf)
    tilts.forEach((_, el) => {
      el.removeEventListener("pointermove", onTiltMove)
      el.removeEventListener("pointerleave", onTiltLeave)
      el.style.transform = ""
    })
  }
}

export function SiteMotion() {
  const pathname = usePathname()
  useEffect(() => startGlobalMotion(), [])
  useEffect(() => {
    let stop = startPageMotion()
    const restart = () => { stop(); stop = startPageMotion() }
    window.addEventListener(MOTION_EVENT, restart)
    return () => { window.removeEventListener(MOTION_EVENT, restart); stop() }
  }, [pathname])
  return null
}
