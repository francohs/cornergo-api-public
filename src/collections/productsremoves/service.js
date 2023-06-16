import Model from './model.js'
import { mapBaseService } from '../../base/service.js'

export default {
  ...mapBaseService(Model),

  createDoc: async (items, user) => {
    try {
      const toSave = []

      for (let item of items) {
        let subtotal = Math.round(item.quantity * item.price)
        toSave.push({
          code: item.code,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          subtotal: subtotal,
          username: user.username
        })
      }

      await Model.insertMany(toSave)

      return
    } catch (error) {
      throw error
    }
  }
}
