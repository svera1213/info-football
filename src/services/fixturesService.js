import { doc, getDoc } from 'firebase/firestore'

import { db } from '../lib/firebase'
import fixturesMock from '../../mocks/fixtures.json'

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true'

/**
 * Returns the raw fixture list for a given league and date.
 * @param {{ leagueId: string, date: string }} params - date in YYYY-MM-DD format
 * @returns {Promise<Array>} raw API-Football response items (FixtureSummary[] after mapping)
 */
export async function getFixtures({ leagueId, date }) {
  if (USE_MOCKS) {
    // Mock mode: return raw API response array from fixtures.json
    return fixturesMock.response
  }

  // Firestore: document key is {YYYY-MM-DD}_{leagueId}, written by scheduledFixtures
  try {
    const docRef = doc(db, 'fixtures', `${date}_${leagueId}`)
    const snapshot = await getDoc(docRef)
    return snapshot.exists() ? snapshot.data().response : []
  } catch (err) {
    throw new Error(`getFixtures(${date}_${leagueId}): ${err.message}`)
  }
}

/**
 * Returns a single raw fixture item by fixture ID.
 * @param {string} fixtureId
 * @returns {Promise<object | null>}
 */
export async function getFixtureById(fixtureId) {
  if (USE_MOCKS) {
    const id = Number(fixtureId)
    return fixturesMock.response.find((item) => item.fixture.id === id) ?? null
  }

  // Firestore: fixtures are stored per {date}_{leagueId} document — direct lookup by fixtureId
  // requires a separate index document or a collectionGroup query.
  // TODO: implement lookup strategy when fixtureId-based reads are needed.
  throw new Error(`getFixtureById(${fixtureId}): Firestore path not yet implemented`)
}
