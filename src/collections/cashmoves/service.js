const CashMoves = require('./model')
const { mapBaseService } = require('../../base/service')

module.exports = {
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
