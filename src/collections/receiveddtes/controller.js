import service from './service.js'
import { mapBaseController } from '../../base/controller.js'

const getQueryDocs = async (req, res, next) => {
  try {
    const { query, select, sort, pagination } = req.body

    let { docs, count } = await service.getQueryDocs(
      query,
      select,
      sort,
      pagination
    )

    if (!req.user.isAdmin) {
      docs = service.filterDtesByAdmin(docs)
    }

    res.status(200).send({ docs, count })
  } catch (error) {
    next(error)
  }
}

async function replaceDoc(req, res, next) {
  try {
    const id = req.params.id
    const doc = req.body.doc

    const replacedDoc = await service.replaceDoc(id, doc)

    if (replacedDoc.receptionDate) {
      if (req.app.io) {
        req.app.io.emit('receiveDte', {
          _id: replacedDoc._id,
          receptionDate: replacedDoc.receptionDate
        })
      }
    }

    res.status(200).send({ doc: replacedDoc })
  } catch (error) {
    next(error)
  }
}

export default {
  ...mapBaseController(service),
  getQueryDocs,
  replaceDoc
}
