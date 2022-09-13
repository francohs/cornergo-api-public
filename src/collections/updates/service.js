const Updates = require('./model')
const Products = require('../products/model')
const { mapBaseService } = require('../../base/service')
const moment = require('moment')

module.exports = {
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
        createdAt: {
          $gte: date + 'T03:00:00.000Z',
          $lte:
            moment(date).add(1, 'day').format('YYYY-MM-DD') + 'T02:59:59.999Z'
        }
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
