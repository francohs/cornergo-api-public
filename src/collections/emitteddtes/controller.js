const service = require('./service')
const { mapBaseController } = require('../../base/controller')

module.exports = {
  ...mapBaseController(service),

  getPayAmounts: async (req, res, next) => {
    try {
      const date = req.query.date
      console.log({ date })
      const response = await service.getPayAmounts(date)

      res.status(200).send(response)
    } catch (error) {
      next(error)
    }
  }
}
