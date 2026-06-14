import { doc, getDoc } from 'firebase/firestore'

import { db } from '../lib/firebase'
import statisticsMock from '../../mocks/statistics.json'

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true'

/**
 * Returns raw statistics data for a given fixture and its teams.
 * Performs parallel fetches for each team document (fixtureId-teamId).
 *
 * @param {string} fixtureId
 * @param {number[]} teamIds
 * @returns {Promise<object[]>} Array of raw statistics objects from Firestore
 */
export async function getFixtureStatistics(fixtureId, teamIds) {
  if (USE_MOCKS) {
    // Mock file contains statistics for both teams in an array
    return statisticsMock.response
  }

  try {
    const fetchPromises = teamIds.map(async (teamId) => {
      const docRef = doc(db, 'statistics', `${fixtureId}-${teamId}`)
      const snapshot = await getDoc(docRef)
      return snapshot.exists() ? snapshot.data().response[0] : null
    })

    const results = await Promise.all(fetchPromises)
    return results.filter(Boolean)
  } catch (err) {
    throw new Error(`getFixtureStatistics(${fixtureId}): ${err.message}`)
  }
}
