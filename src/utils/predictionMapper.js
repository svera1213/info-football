/**
 * Maps a raw API-Football prediction response item to a PredictionData shape.
 *
 * Source fields (from mocks/predictions.json):
 *   predictions.winner, predictions.percent, predictions.advice
 *   teams.home.league.form (full W/D/L history — last 5 chars used)
 *   teams.away.league.form
 *
 * @param {object | null} response - Single item from the predictions response array
 * @returns {{ winner: object, percent: object, advice: string, form: object } | null}
 */
export function toPredictionData(response) {
  if (!response) return null

  const { predictions = {}, teams = {} } = response
  const { winner = null, percent = {}, advice = '' } = predictions

  // league.form is the full match history string (e.g. 'WLDLLWWWW'); last 5 = most recent 5
  const homeForm = (teams.home?.league?.form ?? '').slice(-5)
  const awayForm = (teams.away?.league?.form ?? '').slice(-5)

  return {
    winner: {
      id: winner?.id ?? null,
      name: winner?.name ?? '',
      comment: winner?.comment ?? '',
    },
    percent: {
      home: percent.home ?? '0%',
      draw: percent.draw ?? '0%',
      away: percent.away ?? '0%',
    },
    advice,
    form: {
      home: homeForm,
      away: awayForm,
    },
  }
}
