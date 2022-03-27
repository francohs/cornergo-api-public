const Model = require('./model')
const { mapBaseService } = require('../../base/service')

module.exports = {
  ...mapBaseService(Model),

  createDoc: async (user, store, id, field, doc, mod) => {
    try {
      await Model.create({
        user: user._id,
        username: user.username,
        store,
        id,
        field,
        oldValue: doc[field] ? doc[field].toString() : null,
        newValue: mod[field].toString()
      })
    } catch (error) {
      throw error
    }
  }
}
