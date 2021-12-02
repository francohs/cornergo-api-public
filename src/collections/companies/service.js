const Model = require('./model')
const { mapBaseService } = require('../../base/service')

module.exports = {
  ...mapBaseService(Model),

  getCompany: async () => {
    try {
      return await Model.findById('5fae93a5378e42182886b016')
    } catch (error) {
      throw error
    }
  },

  incBsaleOffset: async () => {
    try {
      return await Model.findOneAndUpdate(
        { _id: '5fae93a5378e42182886b016' },
        { $inc: { bsaleOffset: 1 } }
      )
    } catch (error) {
      throw error
    }
  }
}
