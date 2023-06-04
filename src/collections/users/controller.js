import service from './service.js'
import { mapBaseController } from '../../base/controller.js'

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

export default {
  ...mapBaseController(service),
  updatePassword
}
