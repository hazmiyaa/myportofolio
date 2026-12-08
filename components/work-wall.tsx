import type { CSSProperties } from "react"

/** Decorative hero background: a tilted wall of real work (client edits + Roblox games) drifting slowly. */
export function WorkWall({ images, columns = 6 }: { images: string[]; columns?: number }) {
  const cols = Array.from({ length: columns }, (_, c) => images.filter((_, i) => i % columns === c))
  return <div className="work-wall" aria-hidden="true">
    <div className="ww-plane">
      {cols.map((tiles, c) => <div key={c} className={c % 2 ? "ww-col down" : "ww-col"} style={{ "--ww-dur": `${70 + (c % 3) * 14}s` } as CSSProperties}>
        <div className="ww-track">
          {[...tiles, ...tiles].map((src, i) => <img key={i} src={src} alt="" width={320} height={180} decoding="async" loading={i < tiles.length ? "eager" : "lazy"}/>)}
        </div>
      </div>)}
    </div>
  </div>
}
