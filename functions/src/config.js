// Leagues to sync — can be overridden at runtime via the LEAGUES env variable
export const LEAGUES = process.env.LEAGUES
  ? process.env.LEAGUES.split(',').map((id) => id.trim())
  : ['39', '140', '78', '135', '61'] // Premier League, La Liga, Bundesliga, Serie A, Ligue 1

// Number of days to fetch ahead (today + DAYS_AHEAD - 1)
export const DAYS_AHEAD = 2

// Cron schedules (UTC)
export const SCHEDULES = {
  fixtures: '0 6,18 * * *',  // 2x per day
  predictions: '0 7 * * *',  // 1x per day
}
