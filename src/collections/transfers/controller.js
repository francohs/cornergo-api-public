import service from './service.js'
import { mapBaseController } from '../../base/controller.js'

export default {
  ...mapBaseController(service),

  getDocs: async (req, res, next) => {
    try {
      const { month, year } = req.body

      const docs = await service.getDocs(month, year)

      res.status(201).send({ docs })
    } catch (error) {
      next(error)
    }
  },

  uploadFile: async (req, res, next) => {
    try {
      const { file } = req

      const docs = await service.uploadFile(file)

      res.status(201).send({ docs })
    } catch (error) {
      next(error)
    }
  }
}
