import service from './service.js'
import { mapBaseController } from '../../base/controller.js'

export default {
  ...mapBaseController(service),

  getDocs: async (req, res, next) => {
    try {
      const { date } = req.params
      const docs = await service.getDocs(date)

      res.status(200).send({ docs })
    } catch (error) {
      next(error)
    }
  },

  getDocsByMonth: async (req, res, next) => {
    try {
      const { month, year } = req.params
      const docs = await service.getDocsByMonth(month, year)

      res.status(200).send({ docs: [] })
    } catch (error) {
      next(error)
    }
  }
}
