const moment = require('moment')
moment.locale('es')

module.exports = {
  logTimestamp: () => {
    return '[' + moment().format('DD-MM-YYYY hh:mm:ss') + ']'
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
      $gte: moment(date).format('YYYY-MM-DD') + 'T03:00:00.000Z',
      $lte: moment(date).add(1, 'day').format('YYYY-MM-DD') + 'T02:59:59.999Z'
    }
  }
}
