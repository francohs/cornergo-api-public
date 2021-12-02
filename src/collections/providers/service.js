const Providers = require('./model')
const { mapBaseService } = require('../../base/service')
const ReceivedDtes = require('../receiveddtes/model')

module.exports = {
  ...mapBaseService(Providers),

  createDoc: async doc => {
    try {
      const newProvider = new Providers(doc)

      await ReceivedDtes.updateMany(
        { providerRut: newProvider.rut },
        { providerId: newProvider._id, providerAlias: newProvider.alias }
      )

      return await newProvider.save()
    } catch (error) {
      throw error
    }
  },

  getDistinctAliasByRut: async rut => {
    try {
      return await Providers.distinct('alias', { rut })
    } catch (error) {
      throw error
    }
  }
}
