const EmittedDtes = require('./model')
const { mapBaseService } = require('../../base/service')
const Bsale = require('../../apis/bsale')

module.exports = {
  ...mapBaseService(EmittedDtes),

  createDoc: async doc => {
    try {
      const dte = await Bsale.postDte(doc)
      return dte
      // const newDoc = new EmittedDtes(dte)

      // console.log(newDoc)

      // return await newDoc.save()
    } catch (error) {
      throw error
    }
  }
}
