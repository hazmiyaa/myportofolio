"use client"

import { useLanguage } from "./language"
import { ArrowUpRight } from "lucide-react"
import type { RobloxGame } from "@/lib/roblox-games"

export function GameCard({ game, index }: { game: RobloxGame; index?: number }) {
  const { t } = useLanguage()
  const credit = game.hazmiyaOnly ? t("Sistem game", "Game systems") : game.survival ? t("Game survival", "Survival game") : t("Pengembangan game", "Game development")
  return <a className="game-card rv" href={game.url} target="_blank" rel="noreferrer" data-tilt>
    <img src={game.image} alt="" width={768} height={432} loading="lazy"/>
    <span className="gc-top">{index !== undefined && <span className="gc-num">{String(index + 1).padStart(2, "0")}</span>}<span className="gc-tag">{credit}</span></span>
    <span className="gc-body"><strong>{game.title}</strong><span className="gc-open">{t("Buka di Roblox", "Open in Roblox")}<ArrowUpRight size={15}/></span></span>
  </a>
}
