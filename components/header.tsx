"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Download, Menu, X } from "lucide-react"
import { LanguageSwitch, useLanguage } from "./language"

const navigation = [
  { href: "/", text: "Beranda", english: "Overview" },
  { href: "/videos", text: "Karya video", english: "Video work" },
  { href: "/games", text: "Game Roblox", english: "Roblox games" },
  { href: "/#about", text: "Profil", english: "Profile" },
  { href: "/#contact", text: "Kontak", english: "Contact" },
]

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect

export default function Header() {
  const { t, language } = useLanguage()
  const cv = `/cv/Dicky-Hazmi-Bahrain-CV-${language.toUpperCase()}.pdf`
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [section, setSection] = useState("")
  const toggle = useRef<HTMLButtonElement>(null)
  const nav = useRef<HTMLElement>(null)
  const indicator = useRef<HTMLSpanElement>(null)
  const placed = useRef(false)

  useEffect(() => {
    if (pathname !== "/") { setSection(""); return }
    function updateSection() {
      const line = Math.min(window.innerHeight * .45, 320)
      const sectionId = ["contact", "about"].find(id => {
        const bounds = document.getElementById(id)?.getBoundingClientRect()
        return bounds && bounds.top <= line && bounds.bottom > line
      })
      setSection(sectionId ? "#" + sectionId : "")
    }
    updateSection()
    window.addEventListener("scroll", updateSection, { passive: true })
    return () => window.removeEventListener("scroll", updateSection)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") { setOpen(false); toggle.current?.focus() }
    }
    window.addEventListener("keydown", escape)
    return () => window.removeEventListener("keydown", escape)
  }, [open])

  const active = pathname === "/" ? "/" + section : pathname

  // sliding pill under the active link
  const place = useCallback(() => {
    const bar = indicator.current, container = nav.current
    if (!bar || !container) return
    const link = container.querySelector<HTMLElement>("a[aria-current]")
    if (!link || !link.offsetWidth) { bar.classList.remove("on"); return }
    if (!placed.current) bar.style.transition = "none"
    bar.style.width = `${link.offsetWidth}px`
    bar.style.transform = `translateX(${link.offsetLeft}px)`
    bar.classList.add("on")
    if (!placed.current) { void bar.offsetWidth; bar.style.transition = ""; placed.current = true }
  }, [])
  useIsoLayoutEffect(() => { place() }, [active, language, place])
  useEffect(() => {
    window.addEventListener("resize", place)
    document.fonts?.ready.then(place)
    return () => window.removeEventListener("resize", place)
  }, [place])

  const links = (className: string) => navigation.map(({ href, text, english }, i) => (
    <Link key={href} href={href} className={className} style={{ "--ni": i } as React.CSSProperties}
      aria-current={href === active ? (href.includes("#") ? "location" : "page") : undefined}
      onClick={() => setOpen(false)}>{t(text, english)}</Link>
  ))

  return <header className="topbar">
    <div className="topbar-inner">
      <Link href="/" className="wordmark" onClick={() => setOpen(false)} aria-label={t("Hazmiya, beranda", "Hazmiya, home")}>
        <span>hazmiya<span className="dot">.</span></span>
        <span className="tag">video production · game dev</span>
      </Link>
      <nav ref={nav} aria-label={t("Navigasi utama", "Main navigation")} className="main-nav">
        <span ref={indicator} className="nav-indicator" aria-hidden="true"/>
        {links("nav-btn")}
      </nav>
      <div className="top-tools">
        <LanguageSwitch/>
        <a className="cv-btn" href={cv} download><Download size={14} aria-hidden="true"/><span>CV</span></a>
        <button type="button" className="menu-toggle" ref={toggle} onClick={() => setOpen(!open)}
          aria-label={open ? t("Tutup menu", "Close menu") : t("Buka menu", "Open menu")} aria-controls="mobile-panel" aria-expanded={open}>
          {open ? <X size={20}/> : <Menu size={20}/>}
        </button>
      </div>
    </div>
    <div id="mobile-panel" className={open ? "mobile-panel open" : "mobile-panel"}>
      <nav aria-label={t("Navigasi seluler", "Mobile navigation")}>{links("mp-link")}</nav>
      <div className="mp-tools"><LanguageSwitch/><a className="cv-btn" href={cv} download><Download size={14} aria-hidden="true"/><span>{t("Unduh CV", "Download CV")}</span></a></div>
    </div>
  </header>
}
