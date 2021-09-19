const service = require('./service')
const { mapBaseController } = require('../../base/controller.base')

const updatePassword = async (req, res, next) => {
  try {
    const id = req.params.id
    const doc = req.body.doc

    await service.updatePassword(id, doc)

    res.status(200).send()
  } catch (error) {
    next(error)
  }
}

module.exports = {
  ...mapBaseController(service),
  updatePassword
}
