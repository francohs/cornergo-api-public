import service from './service.js'
import { mapBaseController } from '../../base/controller.js'

export default {
  ...mapBaseController(service),

  currentNumber: async (req, res, next) => {
    try {
      const currentNumber = await service.currentNumber()

      res.status(200).send({ currentNumber })
    } catch (error) {
      next(error)
    }
  }
}
