const Orders = require('./model')
const ProvidersService = require('../providers/service')
const ProductsService = require('../products/service')
const SalesService = require('../sales/service')
const { mapBaseService } = require('../../base/service')

async function getDocs() {
  return await ProvidersService.getDocsByDayOrder()
}

async function getDoc(providerId) {
  try {
    const orders = await Orders.find({ provider: providerId })
      .limit(1)
      .sort({ createdAt: -1 })

    const provider = await ProvidersService.getDoc(providerId)

    const products = await ProductsService.find({
      providers: provider.alias,
      active: true
    })

    const codes = products.reduce((p, c) => [...p, c.code], [])
    const weekSales = await SalesService.getSales(codes, 'week')
    const weekSalesAvg = await SalesService.getSalesAvg(codes)

    const zeroSales = []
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

      if (!weekSale) {
        zeroSales.push(item)
      } else if (product.stock < product.minimum || product.stock < weekSale) {
        order.push(item)
        orderIds.push(item._id)
      }
    }

    const supplies = await Supplies.find({
      product: { $in: orderIds },
      active: true
    }).toArray()

    console.log(`\n[${products.length}] PROVIDER PRODUCTS-------------------`)
    console.log(`\n[${zeroSales.length}] CHECK STOCK------------------------`)
    zeroSales.forEach(i => console.log(i.name, i.stock, i.sale, i.saleAvg))
    console.log(`\n[${order.length}] ORDER------------------------`)
    order.forEach(p => {
      console.log(p.name, p.stock, p.minimum, p.sale, p.saleAvg)

      const suppliesPerProduct = supplies.filter(
        s => s.product == p._id.toString()
      )

      if (suppliesPerProduct.length == 0) console.log('\t[NOT SUPPLY]')

      for (supply of suppliesPerProduct) {
        const stock = p.stock >= 0 ? p.stock : 0
        const min = p.minimum >= p.sale ? p.minimum : p.sale
        const quantity = Math.ceil((min - stock) / supply.packageQuantity)
        console.log(
          '\t',
          supply.providerAlias,
          supply.name,
          supply.unit,
          supply.packageQuantity,
          supply.cost,
          quantity
        )
      }
    })

    return
  } catch (error) {
    throw error
  }
}

module.exports = {
  ...mapBaseService(Orders),
  getDocs,
  getDoc
}
