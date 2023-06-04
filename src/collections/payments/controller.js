import service from './service.js'
import { mapBaseController } from '../../base/controller.js'

export default {
  ...mapBaseController(service),

  createDoc: async (req, res, next) => {
    try {
      const doc = req.body.doc

      const newdoc = await service.createDoc(doc, req.user)

      res.status(201).send({ doc: newdoc })
    } catch (error) {
      next(error)
    }
  }
}
