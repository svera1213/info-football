/**
 * Normalizes player statistics from multiple team documents into a single structure.
 *
 * @param {object[]} rawDocs - Array of raw player statistics objects from Firestore/API-Football
 * @returns {object[]} Array of players with their core statistics
 */
export function toPlayerStats(rawDocs) {
  if (!Array.isArray(rawDocs)) return []

  const allPlayers = []

  rawDocs.forEach((teamData) => {
    const teamId = teamData?.team?.id
    const players = teamData?.players ?? []

    players.forEach((playerEntry) => {
      const { player = {}, statistics = [] } = playerEntry
      const stats = statistics[0] ?? {} // API-Football returns stats in an array

      allPlayers.push({
        id: player.id ?? null,
        name: player.name ?? 'Unknown Player',
        photo: player.photo ?? '',
        teamId,
        rating: stats.games?.rating ?? null,
        goals: stats.goals?.total ?? 0,
        assists: stats.goals?.assists ?? 0,
        cards: {
          yellow: stats.cards?.yellow ?? 0,
          red: stats.cards?.red ?? 0,
        },
      })
    })
  })

  // Sort by rating descending (if available)
  return allPlayers.sort((a, b) => {
    const rA = parseFloat(a.rating) || 0
    const rB = parseFloat(b.rating) || 0
    return rB - rA
  })
}
