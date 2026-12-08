import type { ReactNode } from "react"

/** Editorial section heading: eyebrow, two-line title with a ghost second line, optional hint. */
export function SectionHead({ eyebrow, title, ghost, hint, id, level = 2, children }: {
  eyebrow: ReactNode
  title: ReactNode
  ghost?: ReactNode
  hint?: ReactNode
  id?: string
  level?: 1 | 2
  children?: ReactNode
}) {
  const Heading = level === 1 ? "h1" : "h2"
  return <div className="section-head rv">
    <div>
      <span className="eyebrow">{eyebrow}</span>
      <Heading id={id}>{title}{ghost && <><br/><span className="ghost">{ghost}</span></>}</Heading>
    </div>
    {(hint || children) && <div className="section-aside">{hint && <p className="hint">{hint}</p>}{children}</div>}
  </div>
}
