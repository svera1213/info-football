import { doc, getDoc } from 'firebase/firestore'

import { db } from '../lib/firebase'
import predictionsMock from '../../mocks/predictions.json'

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true'

/**
 * Returns raw prediction data for a given fixture.
 * @param {string} fixtureId
 * @returns {Promise<object | null>} raw API-Football response item (PredictionData after mapping)
 */
export async function getFixturePrediction(fixtureId) {
  if (USE_MOCKS) {
    // Mock file contains a single prediction — returned regardless of fixtureId
    return predictionsMock.response[0] ?? null
  }

  // Firestore: document key is {fixtureId}, written by scheduledPredictions
  try {
    const docRef = doc(db, 'predictions', String(fixtureId))
    const snapshot = await getDoc(docRef)
    console.log(`getFixturePrediction(${fixtureId}): snapshot.exists()=${snapshot.exists()}`)
    console.log(`getFixturePrediction(${fixtureId}): snapshot.data()=${JSON.stringify(snapshot.data())}`)
    return snapshot.exists() ? (snapshot.data().data ?? null) : null
  } catch (err) {
    throw new Error(`getFixturePrediction(${fixtureId}): ${err.message}`)
  }
}
