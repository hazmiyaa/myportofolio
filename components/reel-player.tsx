import type { PortfolioVideo } from "@/lib/video-utils"

/** Inline 16:9 player, shown straight away. It starts muted (browsers block autoplay with sound) and loops;
 *  the visitor can unmute from YouTube's own controls. Lazy, so it only loads near the viewport. */
export function ReelPlayer({ video }: { video: PortfolioVideo }) {
  const id = video.embedUrl.split("/embed/")[1]?.split("?")[0] ?? ""
  const src = `${video.embedUrl}?autoplay=1&mute=1&loop=1&playlist=${id}&rel=0&playsinline=1&modestbranding=1`
  return <div className="reel-player">
    <iframe src={src} title={video.title} loading="lazy" allowFullScreen
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin"/>
  </div>
}
