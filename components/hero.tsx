"use client"

import Link from "next/link"
import { useEffect, useRef, type CSSProperties } from "react"
import { useLanguage } from "./language"
import { VideoPreview } from "./video-preview"
import { StudioMotion } from "./studio-motion"
import { showreel } from "@/lib/video-utils"
import { motionReduced } from "@/lib/motion-pref"
import { WorkWall } from "./work-wall"

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties

export default function Hero({ meta, wall }: { meta: string; wall: string[] }) {
  const { t } = useLanguage()
  const hero = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const coords = useRef<HTMLSpanElement>(null)
  const headline = "Video Editor"

  // cursor spotlight + gentle 3D tilt of the title stage
  useEffect(() => {
    const el = hero.current, st = stage.current
    if (!el || !st || !matchMedia("(hover: hover) and (pointer: fine)").matches) return
    const s = { x: .5, y: .4, tx: .5, ty: .4 }
    let raf = 0
    const tick = () => {
      s.x += (s.tx - s.x) * .1
      s.y += (s.ty - s.y) * .1
      el.style.setProperty("--mx", `${(s.x * 100).toFixed(2)}%`)
      el.style.setProperty("--my", `${(s.y * 100).toFixed(2)}%`)
      if (!motionReduced()) st.style.transform = `rotateX(${((.45 - s.y) * 9).toFixed(2)}deg) rotateY(${((s.x - .5) * 12).toFixed(2)}deg)`
      else st.style.transform = ""
      raf = Math.abs(s.tx - s.x) + Math.abs(s.ty - s.y) > .0008 ? requestAnimationFrame(tick) : 0
    }
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      s.tx = (e.clientX - r.left) / r.width
      s.ty = (e.clientY - r.top) / r.height
      if (coords.current) coords.current.textContent = `X ${s.tx >= .5 ? "+" : "−"}${Math.abs(Math.round((s.tx - .5) * 200))} / Y ${s.ty >= .5 ? "+" : "−"}${Math.abs(Math.round((s.ty - .5) * 200))}`
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const leave = () => { s.tx = .5; s.ty = .4; if (!raf) raf = requestAnimationFrame(tick) }
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerleave", leave)
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); cancelAnimationFrame(raf) }
  }, [])

  return <section className="cine-hero" ref={hero} aria-labelledby="hero-title">
    <WorkWall images={wall}/>
    <div className="cine-shade" aria-hidden="true"/>
    <StudioMotion/>
    <div className="cine-grid" aria-hidden="true"/>

    <div className="cine-top fade-intro" style={d(200)}>
      <span className="live">{t("Portofolio", "Portfolio")} 2026 · <span className="cine-city">Pamulang, </span>{t("Tangerang Selatan", "South Tangerang")}</span>
      <span className="cine-meta">{meta}</span>
    </div>

    <div className="cine-stage-wrap">
      <div className="cine-stage" ref={stage}>
        <div className="cine-line1">
          <span className="cine-dash intro" aria-hidden="true"/>
          <h1 id="hero-title" className="cine-primary" aria-label={t("Video editor & kreator konten — Dicky Hazmi Bahrain", "Video editor & content creator — Dicky Hazmi Bahrain")}>
            {[...headline].map((c, i) => <span key={i} className="split-char" style={{ "--ci": i } as CSSProperties} aria-hidden="true">{c === " " ? " " : c}</span>)}
          </h1>
          <span className="cine-dash intro" aria-hidden="true"/>
        </div>
        <span className="cine-ghost fade-intro" style={d(620)} aria-hidden="true">{t("& Kreator Konten", "& Content Creator")}</span>
      </div>
    </div>

    <div className="cine-foot fade-intro" style={d(760)}>
      <div className="cine-intro">
        <p className="signature"><img src="/portrait.webp" alt="" width={32} height={32}/>{t("Halo, saya Dicky Hazmi Bahrain.", "Hey, I’m Dicky Hazmi Bahrain.")}</p>
        <p>{t("Saya ngedit iklan dan bikin video pendek untuk YouTube dan TikTok. Saya juga bikin game untuk klien sebagai ", "I edit ads and make short videos for YouTube and TikTok. I also build games for clients as a ")}<strong>junior Roblox developer</strong>.</p>
      </div>
      <div className="cine-cta">
        <VideoPreview video={showreel} className="btn-solid"><span>{t("Putar showreel", "Play my reel")}</span><span className="arr" aria-hidden="true">→</span></VideoPreview>
        <Link href="/games" className="btn-ghost"><span>{t("Proyek Roblox", "Roblox projects")}</span><span className="arr" aria-hidden="true">→</span></Link>
      </div>
    </div>

    <div className="cine-rule fade-intro" style={d(900)}>
      <span className="cine-scroll"><span className="scroll-cue" aria-hidden="true"/>{t("Gulir untuk menjelajah", "Scroll to explore")}</span>
      <span ref={coords} className="cine-coords" aria-hidden="true">X +0 / Y +0</span>
    </div>
  </section>
}
