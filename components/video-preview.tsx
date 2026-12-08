"use client"

import { useLanguage } from "./language"

import type { CSSProperties, ReactNode } from "react"
import { Play } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import type { PortfolioVideo } from "@/lib/video-utils"

function VideoDialogBody({ video }: { video: PortfolioVideo }) {
  const { t } = useLanguage()
  return <DialogContent className={video.portrait ? "video-modal max-w-md" : "video-modal max-w-4xl"}>
    <DialogHeader>
      <DialogTitle>{video.title}</DialogTitle>
      <DialogDescription>{video.handle ?? video.platform}{video.caption && " · " + video.caption}</DialogDescription>
    </DialogHeader>
    <iframe src={video.embedUrl} title={video.title} className={video.portrait ? (video.platform === "Instagram" ? "portrait-player ig" : "portrait-player") : "wide-player"} allowFullScreen allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" />
    <div className="player-links"><a href={video.url} target="_blank" rel="noreferrer">{t("Tonton di", "Watch on")} {video.platform}</a>{video.source && <a href={video.source} target="_blank" rel="noreferrer">{t("Unggahan asli", "Original post")}</a>}</div>
  </DialogContent>
}

/** Controlled player, for callers that decide themselves when to open (e.g. the card orbit). */
export function VideoDialog({ video, onClose }: { video: PortfolioVideo | null; onClose: () => void }) {
  return <Dialog open={!!video} onOpenChange={open => { if (!open) onClose() }}>
    {video && <VideoDialogBody video={video}/>}
  </Dialog>
}

export function VideoPreview({ video, className, children, style }: {
  video: PortfolioVideo
  className: string
  children: ReactNode
  style?: CSSProperties
}) {
  return <Dialog>
    <DialogTrigger asChild><button type="button" className={className} style={style}>{children}</button></DialogTrigger>
    <VideoDialogBody video={video}/>
  </Dialog>
}

export function VideoCard({ video, index }: { video: PortfolioVideo; index?: number }) {
  return <VideoPreview video={video} className="media-card rv">
    <span className="card-image" data-tilt>
      <img src={video.thumbnail ?? "/media/showreel.webp"} width="640" height="360" loading="lazy" alt=""/>
      {index !== undefined && <span className="card-num">{String(index + 1).padStart(2, "0")}</span>}
      <span className="card-play"><Play size={16} fill="currentColor"/></span>
    </span>
    <small>{video.handle ?? video.platform}</small><strong>{video.title}</strong>
  </VideoPreview>
}
