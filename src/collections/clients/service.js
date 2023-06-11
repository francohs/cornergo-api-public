import Model from './model.js'
import { mapBaseService } from '../../base/service.js'

export default {
  ...mapBaseService(Model),

  getDocs: async () => {
    try {
      return await Model.find({}).sort({ name: 1 })
    } catch (error) {
      throw error
    }
  }

  // incBalance: async (id, amount) => {
  //   try {
  //     return await Model.findByIdAndUpdate(
  //       id,
  //       {
  //         $inc: { balance: amount }
  //       },
  //       { new: true }
  //     )
  //   } catch (error) {
  //     throw error
  //   }
  // }
}
