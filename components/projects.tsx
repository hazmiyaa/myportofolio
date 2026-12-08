"use client"

import { useLanguage } from "./language"

import { useState } from "react"
import { ExternalLink, Plus } from "lucide-react"
import { creatorProfiles, creatorVideos } from "@/lib/creator-videos"
import { clientProjects } from "@/lib/client-projects"
import { clientVideo, type PortfolioVideo } from "@/lib/video-utils"
import { VideoCard } from "./video-preview"
import { BrandImage } from "./brand-image"
import SearchField from "./search-field"
import { FilterTabs } from "./filter-tabs"

const creators = creatorProfiles.filter(profile => profile.handle !== "@bloxgrowblox")
const clips = creatorVideos.filter(video => video.handle !== "@bloxgrowblox").map(video => ({ ...video, portrait: true }))
const facebook = creators.find(profile => profile.platform === "Facebook")!
const clients = clientProjects.flatMap(client => client.projects.map(project => ({
  group: client.id, video: clientVideo(project, client.label),
})))

type Collection = "channels" | "clients"

export default function Projects() {
  const { t } = useLanguage()
  const [collection, setCollection] = useState<Collection>("clients")
  const [filter, setFilter] = useState("all")
  const [limit, setLimit] = useState(9)
  const [query, setQuery] = useState("")
  const term = query.trim().toLocaleLowerCase("id")
  const creatorView = collection === "channels"
  const options = creatorView ? creators.map(p => [p.handle, p.handle]) : clientProjects.map(c => [c.id, c.label])
  const items: PortfolioVideo[] = creatorView ? clips.filter(c => filter === "all" || c.handle === filter)
    : clients.filter(c => filter === "all" || c.group === filter).map(c => c.video)
  const visible = items.filter(v => [v.title, v.handle, v.platform, v.caption].join(" ").toLocaleLowerCase("id").includes(term))
  const includeFacebook = creatorView && (filter === "all" || filter === facebook.handle) &&
    [facebook.featuredTitle, facebook.handle, facebook.platform].join(" ").toLocaleLowerCase("id").includes(term)
  const total = visible.length + Number(includeFacebook)
  function reset() { setQuery(""); setFilter("all"); setLimit(9) }

  return <section id="koleksi" className="block" aria-labelledby="videos-heading">
    <div className="gallery-head rv">
      <div><span className="eyebrow">{t("Koleksi", "Collection")}</span><h2 id="videos-heading">{creatorView ? t("Video kanal saya", "My channel videos") : t("Karya untuk klien", "Work for clients")}</h2></div>
      <span className="result-count" aria-live="polite"><b>{total}</b> {t("karya", total === 1 ? "item" : "items")}</span>
    </div>
    <div className="gallery-tools rv">
      <FilterTabs label={t("Koleksi video", "Video collections")} value={collection} onChange={value => { setCollection(value); reset() }} options={[
        { value: "clients", label: t("Karya klien", "Client work") },
        { value: "channels", label: t("Kanal saya", "My channels") },
      ]}/>
      <div className="video-filters">
        <select aria-label={creatorView ? t("Pilih kanal", "Choose a channel") : t("Pilih klien", "Choose a client")} value={filter} onChange={e => { setFilter(e.target.value); setLimit(9) }}>
          <option value="all">{creatorView ? t("Semua kanal", "All channels") : t("Semua klien", "All clients")}</option>
          {options.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
        </select>
        <SearchField value={query} label={creatorView ? t("Cari video atau kanal", "Search videos or channels") : t("Cari judul atau klien", "Search titles or clients")} onChange={value => { setQuery(value); setLimit(9) }}/>
      </div>
    </div>
    {total === 0 && <div className="empty"><p>{t("Belum ada video yang cocok dengan pencarian ini.", "No videos match your search.")}</p><button type="button" onClick={reset}>{t("Hapus filter", "Clear filters")}</button></div>}
    <div className="media-grid">
      {includeFacebook && <a className="media-card rv" href={facebook.galleryUrl ?? facebook.url} target="_blank" rel="noreferrer">
        <span className="card-image" data-tilt><img src={facebook.thumbnail} alt="" width={640} height={360} loading="lazy"/><span className="card-play"><ExternalLink size={15}/></span></span>
        <small>{facebook.handle} · {t("Galeri Facebook Reels", "Facebook Reels gallery")}</small><strong>{facebook.featuredTitle}</strong>
      </a>}
      {visible.slice(0, limit).map((video, i) => <VideoCard key={video.url + i} video={video}/>)}
    </div>
    {visible.length > limit && <button type="button" className="btn-ghost more" onClick={() => setLimit(n => n + 9)}><Plus size={16} aria-hidden="true"/>{t("Tampilkan lebih banyak", "Show more")} ({visible.length - limit})</button>}
    {creatorView && <div className="channel-directory rv">{creators.map(p => <a key={p.url} href={p.url} target="_blank" rel="noreferrer"><BrandImage name={p.platform}/><span>{p.platform}</span>{p.handle}<ExternalLink size={13} aria-hidden="true"/></a>)}</div>}
  </section>
}
