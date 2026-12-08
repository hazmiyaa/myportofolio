"use client"

import { useLanguage } from "./language"

import { useState } from "react"
import { robloxGames } from "@/lib/roblox-games"
import { GameCard } from "./game-card"
import SearchField from "./search-field"
import { FilterTabs } from "./filter-tabs"

type Filter = "all" | "systems" | "survival"

export default function GamesGallery() {
  const { t } = useLanguage()
  const [filter, setFilter] = useState<Filter>("all")
  const [query, setQuery] = useState("")
  const term = query.trim().toLocaleLowerCase("id")
  const games = robloxGames.filter(game =>
    (filter === "all" || (filter === "survival" ? game.survival : game.hazmiyaOnly)) &&
    game.title.toLocaleLowerCase("id").includes(term)
  )
  return <section id="koleksi" className="block" aria-labelledby="game-collection">
    <div className="gallery-head rv">
      <div><span className="eyebrow">{t("Koleksi", "Collection")}</span><h2 id="game-collection">{t("Daftar proyek", "Project list")}</h2></div>
      <span className="result-count" aria-live="polite"><b>{games.length}</b> {t("game", games.length === 1 ? "game" : "games")}</span>
    </div>
    <div className="gallery-tools rv">
      <FilterTabs label={t("Filter game", "Filter games")} value={filter} onChange={setFilter} options={[
        { value: "all", label: t("Semua game", "All games") },
        { value: "systems", label: t("Sistem game", "Game systems") },
        { value: "survival", label: "Survival" },
      ]}/>
      <SearchField label={t("Cari nama game", "Search games")} value={query} onChange={setQuery}/>
    </div>
    {games.length ? <div className="game-grid">{games.map((game, i) => <GameCard key={game.id} game={game} index={i}/>)}</div>
      : <div className="empty"><p>{t("Game yang kamu cari belum ketemu di koleksi ini.", "No games match your search.")}</p><button type="button" onClick={() => { setQuery(""); setFilter("all") }}>{t("Tampilkan semua game", "Show all games")}</button></div>}
  </section>
}
