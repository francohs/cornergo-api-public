const service = require('./service')
const { mapBaseController } = require('../../base/controller')

module.exports = {
  ...mapBaseController(service),

  getPayAmounts: async (req, res, next) => {
    try {
      const dates = req.query.dates
      console.log({ dates })
      const response = await service.getPayAmounts(dates)

      res.status(200).send(response)
    } catch (error) {
      next(error)
    }
  }
}
