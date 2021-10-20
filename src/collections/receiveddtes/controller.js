const service = require('./service')
const { mapBaseController } = require('../../base/controller')

module.exports = {
  ...mapBaseController(service),

  getQueryDocs: async (req, res, next) => {
    try {
      await service.syncBsaleDtes()

      const { query, select, sort, pagination } = req.body

      const { docs, count } = await service.getQueryDocs(
        query,
        select,
        sort,
        pagination
      )

      res.status(200).send({ docs, count })
    } catch (error) {
      next(error)
    }
  }
}
