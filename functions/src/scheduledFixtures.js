import { onSchedule } from 'firebase-functions/v2/scheduler'
import { initializeApp, getApps } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

import { LEAGUES, DAYS_AHEAD, SCHEDULES } from './config.js'

if (!getApps().length) initializeApp()

/**
 * Scheduled function: fetches fixtures from API-Football and stores them in Firestore.
 * Runs twice daily at 06:00 and 18:00 UTC.
 *
 * Write pattern per league × day:
 *   GET /fixtures?league={leagueId}&date={YYYY-MM-DD}
 *   db.collection('fixtures').doc('{YYYY-MM-DD}_{leagueId}').set({ response, fetchedAt })
 *
 * TODO: implement fetch logic using process.env.API_FOOTBALL_KEY and API_FOOTBALL_BASE_URL
 */
export const scheduledFixtures = onSchedule(SCHEDULES.fixtures, async () => {
  const db = getFirestore()

  // TODO: implement fixture fetch and store
  // const today = new Date()
  // for (const leagueId of LEAGUES) {
  //   for (let i = 0; i < DAYS_AHEAD; i++) {
  //     const date = formatDate(addDays(today, i))  // 'YYYY-MM-DD'
  //     const response = await fetchFixtures(leagueId, date)
  //     await db.collection('fixtures').doc(`${date}_${leagueId}`).set({ response, fetchedAt: Date.now() })
  //   }
  // }

  void db    // prevent unused variable warning during stub phase
  void LEAGUES
  void DAYS_AHEAD
})
