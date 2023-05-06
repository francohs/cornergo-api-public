const Orders = require('./model')
const ReceivedDtes = require('../receiveddtes/model')
const Providers = require('../providers/model')
const ProvidersService = require('../providers/service')
const ProductsService = require('../products/service')
const SalesService = require('../sales/service')
const SuppliesService = require('../supplies/service')
const { mapBaseService } = require('../../base/service')
const moment = require('moment')

async function getDocs() {
  return await ProvidersService.getDocsByDayOrder()
}

async function getLastOrder(providerId) {
  const lastOrder = await Orders.find({ provider: providerId })
    .limit(1)
    .sort({ createdAt: -1 })
  return lastOrder[0] || null
}

async function getDoc(providerId) {
  try {
    const provider = await ProvidersService.getDoc(providerId)
    const products = await ProductsService.getProductsByProvider(provider.alias)

    const noReceivedDtes = await ReceivedDtes.find({
      providerAlias: provider.alias,
      emissionDate: { $gte: moment().subtract(1, 'week') },
      receptionDate: { $exists: false },
      dteType: 33
    }).count()

    const codes = products.reduce((p, c) => [...p, c.code], [])
    const weekSales = await SalesService.getProductsSales(codes, 'week')
    const weekSalesAvg = await SalesService.getProductsSalesAvg(codes)

    const checkStock = []
    const order = []
    const orderIds = []

    for (product of products) {
      let weekSale = weekSales.find(v => v.code == product.code)
      weekSale = weekSale ? weekSale.quantity : 0
      let weekSaleEst = weekSalesAvg.find(v => v.code == product.code)
      weekSaleAvg = weekSaleEst ? weekSaleEst.avgQuantity : 0
      const marginAvg = weekSaleEst ? weekSaleEst.avgMargin : 0

      const item = {
        ...product,
        weekSale,
        weekSaleAvg,
        weekMargin: weekSale * (product.price - product.cost),
        marginAvg
      }

      const lastSaleDiff = moment().diff(product.lastSale, 'days')
      const lastUpdateDiff = moment().diff(product.lastStockUpdate, 'days')

      if (
        product.stock < 0 ||
        (product.stock > 0 && lastSaleDiff > product.rotation)
      ) {
        if (!product.lastStockUpdate || lastUpdateDiff > 3) {
          checkStock.push(product)
          continue
        }
      }

      if (product.stock < weekSale || product.stock < product.showcase) {
        if (product.maximum && product.stock >= product.maximum) {
          continue
        }
        order.push(item)
        orderIds.push(item._id)
      }
    }

    const supplies = await SuppliesService.getSuppliesByProductsIds(orderIds)

    for (product of order) {
      product.supplies = supplies.filter(
        s => s.product == product._id.toString()
      )

      for (supply of product.supplies) {
        let weekSale = Math.ceil(product.weekSale * 1.3)
        let orderQuantity =
          weekSale > product.showcase ? weekSale : product.showcase
        let stock = product.stock >= 0 ? product.stock : 0
        orderQuantity = product.maximum ? product.maximum : orderQuantity

        orderQuantity = orderQuantity - stock

        orderQuantity =
          product.maximum && orderQuantity > product.maximum
            ? product.maximum - stock
            : orderQuantity

        supply.orderQuantity = Math.ceil(orderQuantity / supply.packageQuantity)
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

    await Providers.findByIdAndUpdate(provider._id, {
      checkStock: checkStock.length,
      noReceivedDtes
    })

    return {
      provider,
      order: order.filter(p => !!p.supply),
      checkStock,
      noReceivedDtes
    }
  } catch (error) {
    throw error
  }
}

async function createDoc(doc) {
  try {
    const query = {
      providerAlias: doc.providerAlias,
      createdAt: {
        $gte: new Date(moment().format('YYYY-MM-DD') + 'T03:00:00.000Z'),
        $lte: new Date(
          moment().add(1, 'day').format('YYYY-MM-DD') + 'T02:59:59.999Z'
        )
      }
    }
    const newDoc = await Orders.findOneAndUpdate(query, doc, { upsert: true })
    const today = new Date()

    for (item of doc.items) {
      ProductsService.replaceDoc(item.product._id, {
        lastOrdered: {
          providerAlias: doc.providerAlias,
          quantity: item.quantity,
          unit: item.supply.unit,
          packageQuantity: item.supply.packageQuantity,
          updatedAt: today
        }
      })
      SuppliesService.replaceDoc(item.supply._id, {
        lastOrdered: {
          quantity: item.quantity,
          updatedAt: today
        }
      })
    }

    await Providers.updateOne(
      { alias: doc.providerAlias },
      {
        lastOrder: today
      }
    )

    return newDoc
  } catch (error) {
    throw error
  }
}

module.exports = {
  ...mapBaseService(Orders),
  getDocs,
  getDoc,
  getLastOrder,
  createDoc
}
