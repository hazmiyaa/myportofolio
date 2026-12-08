import { robloxGames } from "./roblox-games"
import { clientProjects } from "./client-projects"
import { creatorProfiles, creatorVideos } from "./creator-videos"

export const stats = {
  years: 5,
  games: robloxGames.length,
  systemGames: robloxGames.filter(game => game.hazmiyaOnly).length,
  survivalGames: robloxGames.filter(game => game.survival).length,
  clients: clientProjects.length,
  clientVideos: clientProjects.reduce((total, client) => total + client.projects.length, 0),
  channels: creatorProfiles.length,
  shorts: creatorVideos.filter(video => video.handle !== "@bloxgrowblox").length,
  devlogs: creatorVideos.filter(video => video.handle === "@bloxgrowblox").length,
}
