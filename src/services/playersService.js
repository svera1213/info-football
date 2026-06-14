import { doc, getDoc } from 'firebase/firestore'

import { db } from '../lib/firebase'
import playerStatisticsMock from '../../mocks/playerStatistics.json'

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true'

/**
 * Returns raw player statistics data for a given fixture and its teams.
 * Performs parallel fetches for each team document (fixtureId-teamId).
 *
 * @param {string} fixtureId
 * @param {number[]} teamIds
 * @returns {Promise<object[]>} Array of raw player statistics objects from Firestore
 */
export async function getFixturePlayers(fixtureId, teamIds) {
  if (USE_MOCKS) {
    // Mock file contains players for both teams in an array
    return playerStatisticsMock.response
  }

  try {
    const fetchPromises = teamIds.map(async (teamId) => {
      const docRef = doc(db, 'playerStatistics', `${fixtureId}-${teamId}`)
      const snapshot = await getDoc(docRef)
      return snapshot.exists() ? snapshot.data().response[0] : null
    })

    const results = await Promise.all(fetchPromises)
    return results.filter(Boolean)
  } catch (err) {
    throw new Error(`getFixturePlayers(${fixtureId}): ${err.message}`)
  }
}
