import momentTool from '../../tools/moment.js'
import ProductsUpdates from './model.js'
import { mapBaseService } from '../../base/service.js'

const ProductsUpdatesService = mapBaseService(ProductsUpdates)

export default {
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
      // const priceUpdates = await ProductsUpdates.find({
      //   field: 'price',
      //   createdAt: momentTool.getMongoDateQuery(date)
      // }).sort({ providers: -1 })

      const priceUpdates = await ProductsUpdates.aggregate([
        {
          $match: {
            field: 'price',
            createdAt: momentTool.getMongoDateQuery(date)
          }
        },
        {
          $sort: { name: 1, _id: -1 }
        },
        {
          $group: {
            _id: '$name',
            lastElm: { $first: '$$ROOT' }
          }
        },
        {
          $replaceRoot: {
            newRoot: '$lastElm'
          }
        },
        {
          $sort: { provider: -1 }
        }
      ])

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
