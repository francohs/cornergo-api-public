import service from './service.js'
import { mapBaseController } from '../../base/controller.js'

export default {
  ...mapBaseController(service),
  
  createDoc: async (req, res, next) => {
    try {
      const items = req.body

      await service.createDoc(items, req.user)

      res.status(201).send(true)
    } catch (error) {
      next(error)
    }
  },
}
