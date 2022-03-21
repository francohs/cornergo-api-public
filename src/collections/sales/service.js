const Model = require('./model')
const { mapBaseService } = require('../../base/service')
const moment = require('moment')
const statistics = require('../../tools/statistic')

const getProductSales = async (code, range) => {
  const startWeek = moment
    .utc('2020-11-30')
    .subtract(8, 'days')
    .startOf('day')
    .toDate()

  const targetMonth = moment.utc('2020-12-15').subtract(1, 'months')
  const startMonth = targetMonth.startOf('month').toDate()
  const endMonth = targetMonth.endOf('month').toDate()

  const rangeDate = { $gte: startWeek, $lte: endMonth }

  if (range == 'month') {
    rangeDate.$gte = startMonth
  }

  const sales = await Model.aggregate([
    {
      $match: {
        code,
        timestamp: rangeDate
      }
    },
    {
      $group: {
        _id: '$code',
        totalSale: { $sum: '$total' },
        totalMArgin: { $sum: '$margin' },
        totalQuantity: { $sum: '$quantity' }
      }
    }
  ])

  return sales[0] ? sales[0].totalQuantity : 0
}

async function getProductsSales(codes, range) {
  const startWeek = moment
    .utc('2020-11-30')
    .subtract(8, 'days')
    .startOf('day')
    .toDate()

  const targetMonth = moment.utc('2020-12-15').subtract(1, 'months')
  const startMonth = targetMonth.startOf('month').toDate()
  const endMonth = targetMonth.endOf('month').toDate()

  return await Model.aggregate([
    {
      $match: {
        code: { $in: codes },
        timestamp: {
          $gte: range == 'month' ? startMonth : startWeek,
          $lte: endMonth
        }
      }
    },
    {
      $group: {
        _id: '$code',
        quantity: { $sum: '$quantity' }
      }
    },
    {
      $project: {
        _id: 0,
        code: '$_id',
        quantity: 1
      }
    }
  ])
}

async function getProductsSalesAvg(codes) {
  const targetMonth = moment.utc('2020-11-15')
  const startMonth = targetMonth.startOf('month').toDate()
  const endMonth = targetMonth.endOf('month').toDate()

  return await Model.aggregate([
    {
      $match: {
        code: { $in: codes },
        timestamp: { $gte: startMonth, $lte: endMonth }
      }
    },
    {
      $group: {
        _id: {
          code: '$code',
          week: { $dateToString: { format: '%Y-%m-%V', date: '$timestamp' } }
        },
        quantity: { $sum: '$quantity' }
      }
    },
    {
      $group: {
        _id: '$_id.code',
        avg: { $avg: '$quantity' }
      }
    },
    {
      $project: {
        _id: 0,
        code: '$_id',
        avg: { $round: '$avg' }
      }
    }
  ])
}

async function getWeekSaleMode(code) {
  const targetMonth = moment.utc('2020-12-15').subtract(1, 'months')
  const startMonth = targetMonth.startOf('month').toDate()
  const endMonth = targetMonth.endOf('month').toDate()

  const sales = await Model.aggregate([
    {
      $match: {
        code,
        timestamp: { $gte: startMonth, $lte: endMonth }
      }
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%V', date: '$timestamp' } },
        totalSale: { $sum: '$total' },
        totalMArgin: { $sum: '$margin' },
        totalQuantity: { $sum: '$quantity' }
      }
    }
  ])

  return parseInt(
    statistics.getMode(
      sales.reduce((acc, curr) => {
        return [...acc, curr.totalQuantity]
      }, [])
    )
  )
}

module.exports = {
  ...mapBaseService(Model),
  getProductSales,
  getProductsSales,
  getProductsSalesAvg,
  getWeekSaleMode
}
