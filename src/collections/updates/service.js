import momentTool from '../../tools/moment.js'
import Updates from './model.js'
import Products from '../products/model.js'
import { mapBaseService } from '../../base/service.js'

export default {
  ...mapBaseService(Updates),

  createDoc: async (user, store, id, field, doc, mod) => {
    try {
      await Updates.create({
        user: user ? user._id : null,
        username: user ? user.username : 'sistema',
        store,
        id,
        field,
        oldValue: doc[field] ? doc[field].toString() : null,
        newValue: mod[field] ? mod[field].toString() : null
      })
    } catch (error) {
      throw error
    }
  },

  getPriceLabels: async date => {
    try {
      const query = {
        store: 'products',
        field: 'price',
        createdAt: momentTool.getMongoDateQuery(date)
      }
      const priceUpdates = await Updates.find(query)

      const ids = priceUpdates.reduce((acc, crr) => [...acc, crr.id], [])
      const products = await Products.find({
        _id: { $in: ids }
      })
        .select('code name price providers')
        .sort({ providers: -1 })

      return products
    } catch (error) {
      throw error
    }
  }
}
