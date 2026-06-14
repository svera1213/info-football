/**
 * Transforms an array of raw team statistics documents into a normalized object
 * indexed by team ID.
 *
 * @param {object[]} rawDocs - Array of raw statistics objects from Firestore/API-Football
 * @returns {Record<number, Record<string, any>>} Object where keys are team IDs
 */
export function toTeamStats(rawDocs) {
  if (!Array.isArray(rawDocs)) return {}

  return rawDocs.reduce((acc, teamData) => {
    if (!teamData?.team?.id) return acc

    const statsMap = (teamData.statistics ?? []).reduce((sAcc, stat) => {
      sAcc[stat.type] = stat.value
      return sAcc
    }, {})

    acc[teamData.team.id] = statsMap
    return acc
  }, {})
}
