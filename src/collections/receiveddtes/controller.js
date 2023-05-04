const service = require('./service')
const { mapBaseController } = require('../../base/controller')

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

module.exports = {
  ...mapBaseController(service),
  getQueryDocs
}
