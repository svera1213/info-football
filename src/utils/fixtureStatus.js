export const LIVE_STATUSES = ['1H', '2H', 'HT', 'ET', 'BT', 'P', 'INT', 'LIVE']

export function isLiveStatus(statusShort) {
  return LIVE_STATUSES.includes(statusShort)
}
