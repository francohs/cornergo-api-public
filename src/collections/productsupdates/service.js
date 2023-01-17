const ProductsUpdates = require('./model')
const { mapBaseService } = require('../../base/service')
const moment = require('moment')

const ProductsUpdatesService = mapBaseService(ProductsUpdates)

module.exports = {
  ...ProductsUpdatesService,

  createDoc: async (user, product, mod) => {
    try {
      const field = Object.keys(mod)[0]

      await ProductsUpdates.create({
        user: user ? user._id : null,
        username: user ? user.username : 'sistema',
        product: product._id,
        code: product.code,
        name: product.name,
        providers: product.providers,
        field,
        oldValue: product[field] ? product[field].toString() : null,
        newValue: mod[field] ? mod[field].toString() : null
      })
    } catch (error) {
      throw error
    }
  },

  getPriceLabels: async date => {
    try {
      const priceUpdates = await ProductsUpdates.find({
        field: 'price',
        createdAt: {
          $gte: date + 'T03:00:00.000Z',
          $lte:
            moment(date).add(1, 'day').format('YYYY-MM-DD') + 'T02:59:59.999Z'
        }
      }).sort({ providers: -1 })

      // const ids = priceUpdates.reduce((acc, crr) => [...acc, crr.product], [])
      // const products = await Products.find({
      //   _id: { $in: ids }
      // })
      //   .select('code name price providers')
      //   .sort({ providers: -1 })

      return priceUpdates
    } catch (error) {
      throw error
    }
  }
}
