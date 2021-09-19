import moment, { locale, utc, unix as _unix } from 'moment'
locale('es')

export function logTimestamp() {
  return '[' + moment().format('DD-MM-YYYY hh:mm:ss') + ']'
}
export function getDate() {
  return moment().format('DD-MM-YYYY')
}
export function startDate(date) {
  return utc(date).startOf('day').toDate()
}
export function endDate(date) {
  return utc(date).endOf('day').toDate()
}
export function toUnixDate(date) {
  return utc(date).startOf('day').unix()
}
export function fromUnixToDate(unix) {
  return _unix(unix).utc().toDate()
}
export function getExpirationDate(unix, limitDays) {
  return _unix(unix).add(limitDays, 'days').utc().toDate()
}
