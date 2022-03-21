const Products = require('./model')
const ProductsSalesService = require('../sales/service')
const { mapBaseService } = require('../../base/service')

async function getProductsByProvider(provider) {
  return await Products.find({
    providers: provider.alias,
    active: true
  }).lean()
}

async function getProductWithSales(id) {
  try {
    const product = await Products.findById(id).lean()

    const [weekSales, monthSales, salesMode] = await Promise.all([
      ProductsSalesService.getProductSales(product.code, 'week'),
      ProductsSalesService.getProductSales(product.code, 'month'),
      ProductsSalesService.getWeekSaleMode(product.code)
    ])

    let calcMin = weekSales ? weekSales : salesMode
    calcMin = calcMin ? Math.round(calcMin * 1.25) : 4

    return {
      ...product,
      weekSales,
      monthSales,
      calcMin
    }
  } catch (error) {
    throw error
  }
}

module.exports = {
  ...mapBaseService(Products),

  getProductsByProvider,
  getProductWithSales
}
