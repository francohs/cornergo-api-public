import moment from 'moment'

export default {
  logTimestamp: () => {
    return '[' + moment().format('DD-MM-YYYY HH:mm:ss') + ']'
  },
  getDate: () => {
    return moment().format('DD-MM-YYYY')
  },
  startDate: date => {
    return moment(date).startOf('day').toDate()
  },
  endDate: date => {
    return moment(date).endOf('day').toDate()
  },
  toUnixDate: date => {
    return moment(date).startOf('day').unix()
  },
  fromUnixToDate: unix => {
    return moment.unix(unix).toDate()
  },
  getExpirationDate: (unix, limitDays) => {
    return moment.unix(unix).add(limitDays, 'days').toDate()
  },
  getMongoDateQuery: date => {
    return {
      $gte: moment(date).startOf('day').toISOString(),
      $lte: moment(date).endOf('day').toISOString()
    }
  }
}
