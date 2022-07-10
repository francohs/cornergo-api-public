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

  replaceDoc: async (id, doc) => {
    try {
      return await CashMoves.findByIdAndUpdate(id, doc, { new: true }).populate(
        'user'
      )
    } catch (error) {
      throw error
    }
  }
}
