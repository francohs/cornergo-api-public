import Model from './model.js'

export default {
  getDoc: async () => {
    try {
      return await Model.findOne()
    } catch (error) {
      throw error
    }
  }
}
