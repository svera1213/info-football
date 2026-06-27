import { doc, getDocs, collection, getDoc } from 'firebase/firestore'

import { db } from '../lib/firebase'
import fixturesMock from '../../mocks/fixtures.json'

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true'

/**
 * Returns all fixtures from the fixtures collection.
 * @returns {Promise<object[]>} array of fixture data objects
 */
export async function getFixtures() {
  if (USE_MOCKS) {
    // Mock mode: return all fixtures from fixtures.json wrapped in { data: ... }
    return fixturesMock.response.map((item) => ({ data: item }))
  }

  try {
    const fixturesCollectionRef = collection(db, 'fixtures')
    const snapshot = await getDocs(fixturesCollectionRef)
    // Return the data directly to avoid subsequent N+1 fetches
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
  } catch (err) {
    throw new Error(`getFixtures(): ${err.message}`)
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
    const result = fixturesMock.response.find((item) => item.fixture.id === id) ?? null
    return result ? { data: result } : null
  }

  try {
    const docRef = doc(db, 'fixtures', String(fixtureId))
    const snapshot = await getDoc(docRef)
    return snapshot.exists() ? snapshot.data() : null
  } catch (err) {
    throw new Error(`getFixtureById(${fixtureId}): ${err.message}`)
  }
}

