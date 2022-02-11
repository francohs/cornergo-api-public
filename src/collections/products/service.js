const Products = require('./model')
const { mapBaseService } = require('../../base/service')
const ProductsSalesService = require('../productssales/service')

module.exports = {
  ...mapBaseService(Products),

  getProductWithSales: async id => {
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
}
