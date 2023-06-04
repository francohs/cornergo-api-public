import CashMoves from './model.js'
import { mapBaseService } from '../../base/service.js'

export default {
  ...mapBaseService(CashMoves),

  getLast: async () => {
    try {
      return await CashMoves.findOne().sort({ createdAt: -1 }).populate('user')
    } catch (error) {
      throw error
    }
  },

  updateDoc: async (id, mod) => {
    try {
      return await CashMoves.findByIdAndUpdate(id, mod, { new: true }).populate(
        'user'
      )
    } catch (error) {
      throw error
    }
  }
}
