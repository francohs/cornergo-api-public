const Orders = require('./model')
const ProvidersService = require('../providers/service')
const ProductsService = require('../products/service')
const SalesService = require('../sales/service')
const SuppliesService = require('../supplies/service')
const { mapBaseService } = require('../../base/service')
const moment = require('moment')

async function getDocs() {
  return await ProvidersService.getDocsByDayOrder()
}

async function getDoc(providerId) {
  try {
    const orders = await Orders.find({ provider: providerId })
      .limit(1)
      .sort({ createdAt: -1 })

    const provider = await ProvidersService.getDoc(providerId)
    const products = await ProductsService.getProductsByProvider(provider.alias)

    const codes = products.reduce((p, c) => [...p, c.code], [])
    const weekSales = await SalesService.getProductsSales(codes, 'week')
    const weekSalesAvg = await SalesService.getProductsSalesAvg(codes)

    const checkStock = []
    const order = []
    const orderIds = []

    for (product of products) {
      let weekSale = weekSales.find(v => v.code == product.code)
      weekSale = weekSale ? weekSale.quantity : 0
      let weekSaleAvg = weekSalesAvg.find(v => v.code == product.code)
      weekSaleAvg = weekSaleAvg ? weekSaleAvg.avg : 0

      const item = {
        ...product,
        sale: weekSale,
        saleAvg: weekSaleAvg
      }

      const lastSaleDiff = moment().diff(product.lastSale, 'days')

      // agreggar !weekSale a la logica la semana siguiente

      // console.log(product.name, product.stock, item.sale, item.saleAvg)

      if (product.stock < 0 || lastSaleDiff > 8) {
        const lastUpdateDiff = moment().diff(product.lastStockUpdate, 'days')

        if (!product.lastStockUpdate || lastUpdateDiff > 3) {
          checkStock.push(product)
          continue
        }
      }

      if (product.stock < weekSaleAvg || product.stock < product.showcase) {
        order.push(item)
        orderIds.push(item._id)
      }
    }

    const supplies = await SuppliesService.getSuppliesByProductsIds(orderIds)

    // console.log(`\n[${products.length}] PROVIDER PRODUCTS-------------------`)

    // console.log(`\n[${checkStock.length}] CHECK STOCK------------------------`)
    // checkStock.forEach(i => console.log(i.name, i.stock, i.sale, i.saleAvg))

    // console.log(`\n[${order.length}] ORDER------------------------`)
    for (product of order) {
      // console.log(
      //   product.name,
      //   product.stock,
      //   product.minimum,
      //   product.sale,
      //   product.saleAvg
      // )

      product.supplies = supplies.filter(
        s => s.product == product._id.toString()
      )

      // if (suppliesPerProduct.length == 0) console.log('\t[NOT SUPPLY]')

      for (supply of product.supplies) {
        let saleAvg = Math.ceil(product.saleAvg * 1.3)
        let orderQuantity =
          saleAvg > product.showcase ? saleAvg : product.showcase

        supply.orderQuantity = Math.ceil(
          (orderQuantity - product.stock) / supply.packageQuantity
        )

        // console.log(
        //   product.name,
        //   product.stock,
        //   product.showcase,
        //   product.saleAvg,
        //   saleAvg,
        //   orderQuantity,
        //   orderQuantity - product.stock,
        //   supply.packageQuantity,
        //   supply.orderQuantity
        // )

        // console.log(
        //   '\t',
        //   supply.providerAlias,
        //   supply.name,
        //   supply.unit,
        //   supply.packageQuantity,
        //   supply.cost,
        //   supply.orderQuantity
        // )
      }

      // se queda con el supply de menos costo
      const providerSupplies = product.supplies.filter(
        s => s.providerAlias == provider.alias && s.active
      )
      product.supply = providerSupplies.length
        ? providerSupplies.reduce((prev, curr) =>
            prev.cost < curr.cost ? prev : curr
          )
        : null
    }

    return {
      provider,
      order: order.filter(p => !!p.supply),
      checkStock
    }
  } catch (error) {
    throw error
  }
}

module.exports = {
  ...mapBaseService(Orders),
  getDocs,
  getDoc
}
