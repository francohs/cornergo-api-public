import service from './service.js'
import { mapBaseController } from '../../base/controller.js'

export default {
  ...mapBaseController(service),

  getDoc: async (req, res, next) => {
    try {
      const id = req.params.id
      const doc = await service.getDoc(id)

      if (req.app.io) req.app.io.emit('providerUpdate', doc.provider)

      res.status(200).send({ doc })
    } catch (error) {
      next(error)
    }
  },

  createDoc: async (req, res, next) => {
    try {
      const doc = req.body.doc

      const { newdoc, provider } = await service.createDoc(doc)

      if (req.app.io) req.app.io.emit('providerUpdate', provider)

      res.status(201).send({ doc: newdoc })
    } catch (error) {
      next(error)
    }
  }
}
