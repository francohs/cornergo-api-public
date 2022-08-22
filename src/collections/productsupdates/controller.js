const service = require('./service')
const { mapBaseController } = require('../../base/controller')

module.exports = {
  ...mapBaseController(service),

  getPriceLabels: async (req, res, next) => {
    try {
      const { date } = req.query
      const docs = await service.getPriceLabels(date)

      res.status(200).send({ docs })
    } catch (error) {
      next(error)
    }
  }
}
