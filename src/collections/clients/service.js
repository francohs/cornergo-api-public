const Model = require('./model')
const { mapBaseService } = require('../../base/service')

module.exports = {
  ...mapBaseService(Model),

  getDocs: async () => {
    try {
      return await Model.find({}).sort({ name: 1 })
    } catch (error) {
      throw error
    }
  }
}
