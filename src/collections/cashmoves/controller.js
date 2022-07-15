const service = require('./service')
const { mapBaseController } = require('../../base/controller')

module.exports = {
  ...mapBaseController(service),

  getLast: async (req, res, next) => {
    try {
      const doc = await service.getLast()

      res.status(200).send({ doc })
    } catch (error) {
      next(error)
    }
  },

  updateDoc: async (req, res, next) => {
    try {
      const id = req.params.id
      const mod = req.body.mod

      const docUpdated = await service.updateDoc(id, mod)

      res.status(200).send({ doc: docUpdated })
    } catch (error) {
      next(error)
    }
  }
}
