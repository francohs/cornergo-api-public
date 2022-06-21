const EmittedDtes = require('./model')
const { mapBaseService } = require('../../base/service')
const Bsale = require('../../apis/bsale')
const ClientsService = require('../clients/service')

module.exports = {
  ...mapBaseService(EmittedDtes),

  getDoc: async id => {
    try {
      return await EmittedDtes.findById(id).populate('client')
    } catch (error) {
      throw error
    }
  },

  createDoc: async doc => {
    try {
      const dte = await Bsale.postDte(doc)
      console.log({ dte })
      let newDoc = new EmittedDtes(dte)
      console.log({ newDoc })

      if (newDoc.client) {
        newDoc.client = await ClientsService.incBalance(
          newDoc.client,
          -newDoc.totalAmount
        )
      }

      console.log({ newDoc })

      return await newDoc.save()
    } catch (error) {
      throw error
    }
  }
}
