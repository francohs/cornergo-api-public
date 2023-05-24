const service = require('./service')
const { mapBaseController } = require('../../base/controller')

module.exports = {
  ...mapBaseController(service),

  getInventory: async (req, res, next) => {
    try {
      const { provider } = req.query
      const docs = await service.getInventory(provider)

      res.status(200).send({ docs })
    } catch (error) {
      next(error)
    }
  },

  getGeneralInventory: async (req, res, next) => {
    try {
      const { provider } = req.query
      const docs = await service.getGeneralInventory(provider)

      res.status(200).send({ docs })
    } catch (error) {
      next(error)
    }
  },
}
