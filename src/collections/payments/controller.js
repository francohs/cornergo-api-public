const service = require('./service')
const { mapBaseController } = require('../../base/controller')

module.exports = {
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
