import { clientProjects } from "./client-projects"
import { clientVideo, type PortfolioVideo } from "./video-utils"

// Hand-picked client edits that show the range of work: TV ads, event after-movies,
// corporate, digital media and celebrity content.
const picks: { id: string; kind: { id: string; en: string } }[] = [
  { id: "0Sm88rXXwLg", kind: { id: "Iklan TV", en: "TV commercial" } },
  { id: "cI23lFNm4Lk", kind: { id: "After movie event", en: "Event after-movie" } },
  { id: "SGVgG8qVK5M", kind: { id: "Video korporat", en: "Corporate video" } },
  { id: "X3nglGKIN_8", kind: { id: "Konten media digital", en: "Digital media content" } },
  { id: "Z9W2snWV4Vw", kind: { id: "Konten selebriti", en: "Celebrity content" } },
  { id: "WoXc3WM1OBA", kind: { id: "Konten tokoh publik", en: "Public figure content" } },
  { id: "llS97n0Rpvo", kind: { id: "Konten kreator", en: "Creator content" } },
]

const all = clientProjects.flatMap(client => client.projects.map(project => clientVideo(project, client.label)))

export type FeaturedClientVideo = { video: PortfolioVideo; kind: { id: string; en: string } }

export const featuredClientVideos: FeaturedClientVideo[] = picks.flatMap(({ id, kind }) => {
  const video = all.find(v => v.embedUrl.includes(`/embed/${id}`))
  return video ? [{ video, kind }] : []
})

/** Small 16:9 thumbnails of client work (no letterbox bars), one spread across every client. */
export const clientThumbnails = clientProjects.flatMap(client => client.projects.slice(0, 4).map(project => clientVideo(project, client.label).thumbnail!.replace("hqdefault", "mqdefault")))
  .filter((src, i, list) => src.includes("ytimg") && list.indexOf(src) === i)
