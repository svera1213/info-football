import { onSchedule } from 'firebase-functions/v2/scheduler'
import { initializeApp, getApps } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

import { SCHEDULES } from './config.js'

if (!getApps().length) initializeApp()

/**
 * Scheduled function: fetches predictions from API-Football and stores them in Firestore.
 * Runs once daily at 07:00 UTC (after scheduledFixtures writes today's fixture IDs).
 *
 * Write pattern per fixture:
 *   GET /predictions?fixture={fixtureId}
 *   db.collection('predictions').doc('{fixtureId}').set({ response, fetchedAt })
 *
 * TODO: implement prediction fetch logic using process.env.API_FOOTBALL_KEY and API_FOOTBALL_BASE_URL
 */
export const scheduledPredictions = onSchedule(SCHEDULES.predictions, async () => {
  const db = getFirestore()

  // TODO: implement predictions fetch and store
  // const todayFixtureIds = await getTodayFixtureIds(db)
  // for (const fixtureId of todayFixtureIds) {
  //   const response = await fetchPrediction(fixtureId)
  //   await db.collection('predictions').doc(String(fixtureId)).set({ response, fetchedAt: Date.now() })
  // }

  void db  // prevent unused variable warning during stub phase
})
