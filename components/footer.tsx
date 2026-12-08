import { Clapperboard, Gamepad2, Instagram, Linkedin } from "lucide-react"
import Link from "next/link"
import { Copy } from "@/components/language"

export default function Footer() {
  return <footer className="footer">
    <span className="footer-mark rv" aria-hidden="true">hazmiya.</span>
    <div className="footer-row">
      <span>© {new Date().getFullYear()} Dicky Hazmi Bahrain · <Copy id="Editor video & Roblox developer" en="Video editor & Roblox developer"/></span>
      <nav aria-label="Footer">
        <Link href="/videos"><Clapperboard size={15} aria-hidden="true"/><Copy id="Karya video" en="Video work"/></Link>
        <Link href="/games"><Gamepad2 size={15} aria-hidden="true"/><Copy id="Game Roblox" en="Roblox games"/></Link>
        <span className="footer-sep" aria-hidden="true"/>
        <a href="https://www.linkedin.com/in/hazmiya/" target="_blank" rel="noreferrer"><Linkedin size={15} aria-hidden="true"/>LinkedIn</a>
        <a href="https://www.instagram.com/dikikul/" target="_blank" rel="noreferrer"><Instagram size={15} aria-hidden="true"/>Instagram</a>
      </nav>
    </div>
  </footer>
}
