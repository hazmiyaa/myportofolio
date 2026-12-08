import Link from "next/link"
import { Copy } from "@/components/language"
import { Instagram, Linkedin, Mail, MapPin, Phone } from "lucide-react"
import { aiTools, BrandImage } from "@/components/brand-image"
import Hero from "@/components/hero"
import Contact from "@/components/contact"
import ProfilePortrait from "@/components/profile-portrait"
import { GameCard } from "@/components/game-card"
import { SectionHead } from "@/components/section-head"
import { KpiBand } from "@/components/kpi-band"
import { CardOrbit, type OrbitItem } from "@/components/card-orbit"
import { VideoTrack } from "@/components/video-track"
import { creatorVideos } from "@/lib/creator-videos"
import { robloxGames } from "@/lib/roblox-games"
import { requestLanguage } from "@/lib/request-language"
import { stats } from "@/lib/stats"
import { clientThumbnails, featuredClientVideos } from "@/lib/featured-clients"

const shorts = creatorVideos.filter(video => video.handle !== "@bloxgrowblox").map(video => ({ ...video, portrait: true }))
// hero wall: client edits interleaved with Roblox covers (two edits, then one game)
const wall = clientThumbnails.flatMap((src, i) => i % 2 && robloxGames[(i - 1) / 2] ? [src, robloxGames[(i - 1) / 2].image] : [src]).slice(0, 48)
const featuredGames = [0, 14, 4, 1, 6, 15].map(i => robloxGames[i])

export default async function Home() {
  const en = await requestLanguage() === "en"
  const meta = en
    ? `${stats.years}+ years editing · ${stats.games} Roblox projects · ${stats.clientVideos} client videos`
    : `${stats.years}+ tahun editing · ${stats.games} proyek Roblox · ${stats.clientVideos} video klien`
  const orbit: OrbitItem[] = featuredClientVideos.map(({ video, kind }) => ({
    kind: "video", title: video.handle!, label: en ? kind.en : kind.id,
    image: video.thumbnail!, accent: "110, 168, 255", video,
  }))
  return <main id="main" className="home">
    <Hero meta={meta} wall={wall}/>

    <div className="shell">
      <KpiBand label={en ? "Key numbers" : "Angka utama"} items={[
        { value: stats.years, suffix: "+", label: <Copy id="Tahun mengedit video" en="Years editing video"/> },
        { value: stats.clientVideos, label: <Copy id="Video untuk klien" en="Videos for clients"/> },
        { value: stats.clients, label: <Copy id="Klien & brand" en="Clients & brands"/> },
        { value: stats.channels, label: <Copy id="Kanal kreator" en="Creator channels"/> },
        { value: stats.games, label: <Copy id="Proyek game Roblox" en="Roblox game projects"/> },
        { value: aiTools.length, label: <Copy id="Perangkat AI harian" en="AI tools I use daily"/> },
      ]}/>

      <section className="block" aria-labelledby="work-title">
        <SectionHead id="work-title" eyebrow={<Copy id="01 — Karya pilihan" en="01 — Selected work"/>}
          title={<Copy id="Tujuh video klien," en="Seven client videos,"/>} ghost={<Copy id="tujuh gaya editing." en="seven editing styles."/>}
          hint={<Copy id="Iklan TV, after movie, video korporat, sampai konten selebriti. Klik kartu untuk membawanya ke depan, lalu klik lagi untuk memutar videonya." en="TV ads, after-movies, corporate films and celebrity content. Click a card to bring it forward, then click again to play it."/>}>
          <Link href="/videos#koleksi" className="link-arrow"><Copy id="Semua karya klien" en="All client work"/> <span aria-hidden="true">→</span></Link>
        </SectionHead>
        <CardOrbit items={orbit}/>
      </section>

      <section className="block" id="portfolio" aria-labelledby="video-title">
        <SectionHead id="video-title" eyebrow={<Copy id="02 — Video" en="02 — Video"/>}
          title={<Copy id="Video pendek," en="Short videos,"/>} ghost={<Copy id="dari kanal saya sendiri." en="from my own channels."/>}
          hint={<Copy id="Video yang saya buat untuk YouTube dan TikTok. Klik salah satu untuk memutarnya di sini." en="Videos I made for YouTube and TikTok. Click one to play it right here."/>}>
          <Link href="/videos" className="link-arrow"><Copy id="Semua video" en="All videos"/> <span aria-hidden="true">→</span></Link>
        </SectionHead>
        <VideoTrack videos={shorts}/>
      </section>

      <section className="block" aria-labelledby="game-title">
        <SectionHead id="game-title" eyebrow={<Copy id="03 — Roblox" en="03 — Roblox"/>}
          title={<Copy id={`${stats.games} dunia,`} en={`${stats.games} worlds,`}/>} ghost={<Copy id="dibangun di Roblox Studio." en="built in Roblox Studio."/>}
          hint={<Copy id="Alchemist Forest, 7Days Forest Survival, dan Mount Ilamona adalah beberapa proyek Roblox yang saya kerjakan." en="Alchemist Forest, 7Days Forest Survival, and Mount Ilamona are a few of the Roblox projects I’ve worked on."/>}>
          <Link href="/games" className="link-arrow"><Copy id="Semua game" en="All games"/> <span aria-hidden="true">→</span></Link>
        </SectionHead>
        <div className="game-grid feature">{featuredGames.map((game, i) => <GameCard key={game.id} game={game} index={i}/>)}</div>
      </section>

      <section id="about" className="block" aria-labelledby="about-title">
        <SectionHead id="about-title" eyebrow={<Copy id="04 — Profil" en="04 — Profile"/>}
          title={<Copy id="Saya Dicky," en="I’m Dicky,"/>} ghost={<Copy id="editor & pembuat game." en="editor & game builder."/>}/>
        <div className="panel about rv">
          <ProfilePortrait/>
          <div className="about-copy">
            <p className="location"><MapPin size={15} aria-hidden="true"/><Copy id="Pamulang, Tangerang Selatan" en="Pamulang, South Tangerang"/></p>
            <p><Copy id="Saya Dicky, lulusan Ilmu Komunikasi peminatan Periklanan dari Universitas Muhammadiyah Jakarta. Sudah lebih dari lima tahun saya mengedit video untuk klien dan media sosial." en="I’m Dicky. I studied advertising at Universitas Muhammadiyah Jakarta and have spent over five years editing videos for clients and social media."/></p>
            <p><Copy id="Saya juga bikin game untuk klien di Roblox Studio. Di beberapa proyek, saya khusus mengerjakan sistem gamenya. Saya bagikan prosesnya di" en="I also build client games in Roblox Studio. On some projects, my role is to build the game systems. I share clips of that work on"/>{" "}<a href="https://www.tiktok.com/@bloxgrowblox" target="_blank" rel="noreferrer" className="brand-link"><BrandImage name="TikTok" size={16}/>@bloxgrowblox</a>.</p>
            <dl className="skill-list" id="skills">
              <div><dt>Video</dt><dd><Copy id="Editing video, motion graphics, videografi" en="Video editing, motion graphics, videography"/></dd></div>
              <div><dt>Game</dt><dd><Copy id="Roblox Studio, pengembangan sistem game" en="Roblox Studio, game systems development"/></dd></div>
              <div><dt><Copy id="Perangkat AI" en="AI tools"/></dt><dd><ul className="ai-tools">{aiTools.map(name => <li key={name}><BrandImage name={name} size={22}/>{name}</li>)}</ul></dd></div>
            </dl>
          </div>
        </div>
      </section>

      <section id="contact" className="block contact" aria-labelledby="contact-title">
        <SectionHead id="contact-title" eyebrow={<Copy id="05 — Kontak" en="05 — Contact"/>}
          title={<Copy id="Punya ide?" en="Got an idea?"/>} ghost={<Copy id="Ayo kerjakan bareng." en="Let’s make it together."/>}/>
        <div className="contact-grid">
          <div className="contact-info rv">
            <p className="contact-intro"><Copy id="Punya ide video atau proyek Roblox? Ceritakan ke saya." en="Got a video idea or a Roblox project in mind? I’d love to hear about it."/></p>
            <a className="mail-line" href="mailto:bahriandicky@gmail.com"><Mail size={18} aria-hidden="true"/>bahriandicky@gmail.com</a>
            <div className="contact-social">
              <a href="https://www.linkedin.com/in/hazmiya/" target="_blank" rel="noreferrer"><Linkedin size={16} aria-hidden="true"/>LinkedIn</a>
              <a href="https://www.instagram.com/dikikul/" target="_blank" rel="noreferrer"><Instagram size={16} aria-hidden="true"/>Instagram</a>
              <a href="tel:+6289635913489"><Phone size={16} aria-hidden="true"/><Copy id="Telepon" en="Call me"/></a>
            </div>
          </div>
          <div className="panel rv"><Contact/></div>
        </div>
      </section>
    </div>
  </main>
}
