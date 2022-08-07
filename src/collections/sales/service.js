const Sales = require('./model')
const { mapBaseService } = require('../../base/service')
const moment = require('moment')
const statistics = require('../../tools/statistic')

const getProductSales = async (code, range) => {
  const startWeek = moment().subtract(8, 'days').startOf('day').toDate()

  const targetMonth = moment().subtract(1, 'months')
  const startMonth = targetMonth.startOf('month').toDate()
  const endMonth = targetMonth.endOf('month').toDate()

  const rangeDate = { $gte: startWeek, $lte: endMonth }

  if (range == 'month') {
    rangeDate.$gte = startMonth
  }

  const sales = await Sales.aggregate([
    {
      $match: {
        code,
        createdAt: rangeDate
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
  const startWeek = moment().subtract(8, 'days').startOf('day').toDate()

  const targetMonth = moment().subtract(1, 'months')
  const startMonth = targetMonth.startOf('month').toDate()
  const endMonth = targetMonth.endOf('month').toDate()

  const today = new Date()

  return await Sales.aggregate([
    {
      $match: {
        code: { $in: codes },
        createdAt: {
          $gte: range == 'month' ? startMonth : startWeek,
          $lte: range == 'month' ? endMonth : today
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
  const targetMonth = moment().subtract(1, 'months')
  const startMonth = targetMonth.startOf('month').toDate()
  const endMonth = targetMonth.endOf('month').toDate()

  return await Sales.aggregate([
    {
      $match: {
        code: { $in: codes }
        // createdAt: { $gte: startMonth, $lte: endMonth }
      }
    },
    {
      $group: {
        _id: {
          code: '$code',
          week: { $dateToString: { format: '%Y-%m-%V', date: '$createdAt' } }
        },
        quantity: { $sum: '$quantity' },
        margin: { $sum: '$margin' }
      }
    },
    {
      $group: {
        _id: '$_id.code',
        avgQuantity: { $avg: '$quantity' },
        maxQuantity: { $max: '$quantity' },
        avgMargin: { $avg: '$margin' },
        maxMargin: { $max: '$margin' }
      }
    },
    {
      $project: {
        _id: 0,
        code: '$_id',
        avgQuantity: { $round: '$avgQuantity' },
        maxQuantity: '$maxQuantity',
        avgMargin: { $round: '$avgMargin' },
        maxMargin: '$maxMargin'
      }
    }
  ])
}

async function getWeekSaleMode(code) {
  const targetMonth = moment().subtract(1, 'months')
  const startMonth = targetMonth.startOf('month').toDate()
  const endMonth = targetMonth.endOf('month').toDate()

  const sales = await Sales.aggregate([
    {
      $match: {
        code,
        createdAt: { $gte: startMonth, $lte: endMonth }
      }
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%V', date: '$createdAt' } },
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

const mongoose = require('mongoose')

module.exports = {
  ...mapBaseService(Sales),
  getProductSales,
  getProductsSales,
  getProductsSalesAvg,
  getWeekSaleMode,
  async getProductSalesAvg(id) {
    const targetMonth = moment().subtract(1, 'months')
    const startMonth = targetMonth.startOf('month').toDate()
    const endMonth = targetMonth.endOf('month').toDate()

    const weekSales = await Sales.aggregate([
      {
        $match: {
          product: mongoose.Types.ObjectId(id)
          // createdAt: { $gte: startMonth, $lte: endMonth }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%V', date: '$createdAt' } },
          quantity: { $sum: '$quantity' },
          margin: { $sum: '$margin' }
        }
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          week: '$_id',
          quantity: '$quantity',
          margin: '$margin'
        }
      }
    ])

    const weekSaleAvg = Math.round(
      weekSales.reduce((acc, curr) => acc + curr.quantity, 0) / weekSales.length
    )

    const weekMarginAvg = Math.round(
      weekSales.reduce((acc, curr) => acc + curr.margin, 0) / weekSales.length
    )

    return {
      weekSales,
      weekSaleAvg,
      weekMarginAvg
    }
  }
}
