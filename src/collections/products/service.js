const { mapBaseService } = require('../../base/service')
const Products = require('./model')
const SalesService = require('../sales/service')
const ProductsUpdatesService = require('../productsupdates/service')
const moment = require('moment')

const ProductsService = mapBaseService(Products)

const getProductsByProvider = async providerAlias => {
  return await Products.find({
    providers: providerAlias,
    active: true
  }).lean()
}

const getProductWithSales = async id => {
  try {
    const product = await Products.findById(id).lean()

    const [weekSales, monthSales, salesMode] = await Promise.all([
      SalesService.getProductSales(product.code, 'week'),
      SalesService.getProductSales(product.code, 'month'),
      SalesService.getWeekSaleMode(product.code)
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

const getInventory = async providerAlias => {
  try {
    const products = await getProductsByProvider(providerAlias)

    const codes = products.reduce((p, c) => [...p, c.code], [])
    const weekSales = await SalesService.getProductsSales(codes, 'week')
    const weekSalesAvg = await SalesService.getProductsSalesAvg(codes)
    const checkStock = []

    for (let product of products) {
      let weekSale = weekSales.find(v => v.code == product.code)
      weekSale = weekSale ? weekSale.quantity : 0
      let weekSaleAvg = weekSalesAvg.find(v => v.code == product.code)
      weekSaleAvg = weekSaleAvg ? weekSaleAvg.avgQuantity : 0

      product = {
        ...product,
        sale: weekSale,
        saleAvg: weekSaleAvg
      }

      const lastSaleDiff = moment().diff(product.lastSale, 'days')

      if (
        product.stock < 0 ||
        (product.stock > 0 && lastSaleDiff > product.rotation)
      ) {
        const lastUpdateDiff = moment().diff(product.lastStockUpdate, 'days')

        if (
          product.stock < 0 ||
          !product.lastStockUpdate ||
          lastUpdateDiff > 7
        ) {
          checkStock.push(product)
        }
      }
    }

    // console.log(checkStock)

    return checkStock
  } catch (error) {
    throw error
  }
}

module.exports = {
  ...ProductsService,

  getDoc: async id => {
    try {
      const product = await Products.findById(id).populate('pack.product')
      const sales = await SalesService.getProductSalesAvg(id)
      return { ...product.toObject(), ...sales }
    } catch (error) {
      throw error
    }
  },

  getQueryDocs: async (query, select, sort, pagination, populate) => {
    const withSales =
      !!select &&
      (select.includes('weekSale') || select.includes('weekSaleAvg'))

    if (withSales) {
      select = [...select, 'cost', 'price']
    }

    let { docs, count } = await ProductsService.getQueryDocs(
      query,
      select,
      sort,
      pagination,
      populate
    )

    if (withSales) {
      const codes = docs.reduce((p, c) => [...p, c.code], [])
      const weekSales = await SalesService.getProductsSales(codes, 'week')
      const weekSalesAvg = await SalesService.getProductsSalesAvg(codes)

      docs = docs.map(product => {
        let weekSale = weekSales.find(v => v.code == product.code)
        weekSale = weekSale ? weekSale.quantity : 0
        let weekSaleEst = weekSalesAvg.find(v => v.code == product.code)

        return {
          ...product.toObject(),
          weekSale,
          weekSaleAvg: weekSaleEst ? weekSaleEst.avgQuantity : 0,
          marginAvg: weekSaleEst ? weekSaleEst.avgMargin : 0,
          marginMax: weekSaleEst ? weekSaleEst.maxMargin : 0
        }
      })

      // console.log(docs)
    }

    return { docs, count }
  },

  getProductsByProvider,
  getProductWithSales,
  getInventory,

  getPrice: async id => {
    try {
      return await Products.findById(id).select('code name price')
    } catch (error) {
      throw error
    }
  },

  findDoc: async equal => {
    try {
      return await Products.findOne(equal).select(
        'code name stock price pack exempt cost batPrice'
      )
    } catch (error) {
      throw error
    }
  },

  updateDoc: async (user, store, id, mod) => {
    try {
      const field = Object.keys(mod)[0]
      if (field == 'stock') {
        mod.lastStockUpdate = new Date()
      }
      const product = await Products.findByIdAndUpdate(id, mod).lean()
      if (field != 'lastStockUpdate') {
        await ProductsUpdatesService.createDoc(user, product, mod)
      }

      product[field] = mod[field]
      if (field == 'stock') {
        product.lastStockUpdate = mod.lastStockUpdate
      }

      return product
    } catch (error) {
      throw error
    }
  },

  addSale: async item => {
    try {
      console.log(item.product, item.quantity, item.pack)
      if (item.pack && item.pack.length) {
        for (itemPack of item.pack) {
          let quantity = item.quantity * itemPack.quantity
          await Products.findByIdAndUpdate(itemPack.product, {
            $inc: { stock: -quantity },
            $set: { lastSale: new Date() }
          })
        }

        await Products.findByIdAndUpdate(item.product, {
          $inc: { totalSales: item.quantity },
          $set: { lastSale: new Date() }
        })
      } else {
        await Products.findByIdAndUpdate(item.product, {
          $inc: { stock: -item.quantity, totalSales: item.quantity },
          $set: { lastSale: new Date() }
        })
      }
    } catch (error) {
      throw error
    }
  }
}
