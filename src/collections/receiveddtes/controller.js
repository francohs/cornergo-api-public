const service = require('./service')
const { mapBaseController } = require('../../base/controller')
const bsale = require('../../apis/bsale')

module.exports = {
  ...mapBaseController(service),

  getQueryDocs: async (req, res, next) => {
    try {
      const bsaleDtes = await bsale.find()

      console.log(bsaleDtes)

      res.status(200)
    } catch (error) {
      next(error)
    }
  }
}
