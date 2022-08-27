const service = require('./service')
const { mapBaseController } = require('../../base/controller')

module.exports = {
  ...mapBaseController(service),

  getPayments: async (req, res, next) => {
    try {
      const { dates } = req.body
      console.log({ dates })
      const response = await service.getPayments(dates)

      res.status(200).send(response)
    } catch (error) {
      next(error)
    }
  },

  getSalesByDate: async (req, res, next) => {
    try {
      const { date } = req.query
      const response = await service.getSalesByDate(date)

      res.status(200).send(response)
    } catch (error) {
      next(error)
    }
  }
}
