import type { Metadata } from "next"
import { Copy } from "@/components/language"
import { requestLanguage } from "@/lib/request-language"
import { robloxGames, robloxProfileUrl } from "@/lib/roblox-games"
import { creatorProfiles, creatorVideos } from "@/lib/creator-videos"
import { BrandImage } from "@/components/brand-image"
import GamesGallery from "@/components/games-gallery"
import { CoverDeck } from "@/components/cover-deck"
import { SectionHead } from "@/components/section-head"
import { KpiBand } from "@/components/kpi-band"
import { VideoTrack } from "@/components/video-track"
import { stats } from "@/lib/stats"

export async function generateMetadata(): Promise<Metadata> {
  return { title: await requestLanguage() === "en" ? "Roblox games" : "Game Roblox" }
}

export default async function GamesPage() {
  const en = await requestLanguage() === "en"
  const covers = [robloxGames[0], robloxGames[1], robloxGames[2], robloxGames[14], robloxGames[15]]
  const developer = creatorProfiles.find(profile => profile.handle === "@bloxgrowblox")!
  const devlogs = creatorVideos.filter(video => video.handle === developer.handle).map(video => ({ ...video, portrait: true }))
  return <main id="main" className="library">
    <div className="shell">
      <header className="page-head">
        <SectionHead level={1} eyebrow="Roblox Studio"
          title={<Copy id="Game Roblox," en="Roblox games,"/>} ghost={<Copy id={`${robloxGames.length} proyek.`} en={`${robloxGames.length} projects.`}/>}
          hint={<Copy id={`Ini ${robloxGames.length} proyek Roblox yang pernah saya kerjakan, termasuk game untuk klien.`} en={`Here are ${robloxGames.length} Roblox projects I’ve worked on, including games for clients.`}/>}/>
      </header>
      <KpiBand label={en ? "Game numbers" : "Angka game"} items={[
        { value: stats.games, label: <Copy id="Proyek Roblox" en="Roblox projects"/> },
        { value: stats.systemGames, label: <Copy id="Khusus sistem game" en="Game systems only"/> },
        { value: stats.survivalGames, label: <Copy id="Game survival" en="Survival games"/> },
        { value: stats.devlogs, label: <Copy id="Klip devlog" en="Devlog clips"/> },
      ]}/>

      <section className="panel spotlight game rv" aria-labelledby="role-title">
        <CoverDeck mode="game" items={covers}/>
        <div className="spotlight-copy">
          <span className="eyebrow"><Copy id="Peran saya" en="My role"/></span>
          <h2 id="role-title"><Copy id="Dari ide," en="From idea,"/><br/><span className="ghost"><Copy id="sampai sistem game." en="to game systems."/></span></h2>
          <p><Copy id="Saya mengerjakan game seperti Alchemist Forest dan Altura Catena. Di tujuh proyek lainnya, termasuk Mount Ilamona dan Hanta Wood, saya khusus mengembangkan sistem gamenya." en="I worked on games like Alchemist Forest and Altura Catena. On seven other projects, including Mount Ilamona and Hanta Wood, I worked specifically on the game systems."/></p>
          <a href={robloxProfileUrl} className="btn-ghost" target="_blank" rel="noreferrer"><span><Copy id="Profil Roblox saya" en="My Roblox profile"/></span><span className="arr" aria-hidden="true">→</span></a>
        </div>
      </section>

      <GamesGallery/>

      <section className="block" aria-labelledby="devlog-title">
        <SectionHead id="devlog-title" eyebrow="Devlog"
          title={<Copy id="Proses pengembangan," en="Behind the build,"/>} ghost={<Copy id="klip per klip." en="clip by clip."/>}
          hint={<Copy id="Cuplikan animasi, kontrol mobile, dan cutscene yang saya bagikan selama pengembangan." en="A few clips of animations, touch controls, and cutscenes from my projects."/>}>
          <a className="link-arrow brand-link" href={developer.url} target="_blank" rel="noreferrer"><BrandImage name="TikTok" size={16}/>{developer.handle} <span aria-hidden="true">→</span></a>
        </SectionHead>
        <VideoTrack videos={devlogs}/>
      </section>
    </div>
  </main>
}
