import type { Metadata } from "next"
import { Copy } from "@/components/language"
import { requestLanguage } from "@/lib/request-language"
import Projects from "@/components/projects"
import { ReelPlayer } from "@/components/reel-player"
import { showreel } from "@/lib/video-utils"
import { featuredClientVideos } from "@/lib/featured-clients"
import { CoverDeck } from "@/components/cover-deck"
import { SectionHead } from "@/components/section-head"
import { KpiBand } from "@/components/kpi-band"
import { stats } from "@/lib/stats"

export async function generateMetadata(): Promise<Metadata> {
  return { title: await requestLanguage() === "en" ? "Video work" : "Karya video" }
}

export default async function VideosPage() {
  const en = await requestLanguage() === "en"
  const covers = featuredClientVideos.map(({ video, kind }) => ({ title: `${video.handle} · ${en ? kind.en : kind.id}`, image: video.thumbnail!, url: video.url, video }))
  return <main id="main" className="library">
    <div className="shell">
      <header className="page-head">
        <SectionHead level={1} eyebrow={<Copy id="Editing video" en="Video editing"/>}
          title={<Copy id="Karya video," en="Video work,"/>} ghost={<Copy id="klien & kanal." en="clients & channels."/>}
          hint={<Copy id="Di sini saya kumpulkan video untuk klien dan konten kanal saya di YouTube, TikTok, dan Facebook." en="This is a mix of client edits and videos from my YouTube, TikTok, and Facebook channels."/>}/>
      </header>
      <KpiBand label={en ? "Video numbers" : "Angka video"} items={[
        { value: stats.clientVideos, label: <Copy id="Video untuk klien" en="Videos for clients"/> },
        { value: stats.clients, label: <Copy id="Klien & brand" en="Clients & brands"/> },
        { value: stats.shorts, label: <Copy id="Video pendek di kanal" en="Shorts on my channels"/> },
        { value: stats.channels, label: <Copy id="Kanal kreator" en="Creator channels"/> },
      ]}/>

      <section className="block reel" aria-labelledby="reel-title">
        <SectionHead id="reel-title" eyebrow="Showreel"
          title={<Copy id="Gaya editing saya," en="My editing style,"/>} ghost={<Copy id="dalam satu video." en="in one video."/>}
          hint={<Copy id="Cuplikan dari beberapa proyek klien, dirangkum jadi satu. Nyalakan suaranya di player." en="Moments from client projects, cut into one reel. Unmute it in the player."/>}/>
        <div className="rv"><ReelPlayer video={showreel}/></div>
      </section>

      <section className="panel spotlight rv" aria-labelledby="picks-title">
        <CoverDeck mode="video" items={covers}/>
        <div className="spotlight-copy">
          <span className="eyebrow"><Copy id="Klien pilihan" en="Selected clients"/></span>
          <h2 id="picks-title"><Copy id="Tujuh video," en="Seven videos,"/><br/><span className="ghost"><Copy id="tujuh gaya." en="seven styles."/></span></h2>
          <p><Copy id="Iklan TV, video korporat, event, sampai konten selebriti. Geser untuk memilih, klik kartu depan untuk memutar." en="TV ads, corporate films, events and celebrity content. Swipe to browse, click the front card to play."/></p>
          <a href="#koleksi" className="btn-ghost"><span><Copy id="Semua karya klien" en="All client work"/></span><span className="arr" aria-hidden="true">↓</span></a>
        </div>
      </section>

      <Projects/>
    </div>
  </main>
}
