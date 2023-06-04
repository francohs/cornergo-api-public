import service from './service.js'
import { mapBaseController } from '../../base/controller.js'

export default {
  ...mapBaseController(service),

  getInventory: async (req, res, next) => {
    try {
      const { provider } = req.query
      const docs = await service.getInventory(provider)

      res.status(200).send({ docs })
    } catch (error) {
      next(error)
    }
  }
}
