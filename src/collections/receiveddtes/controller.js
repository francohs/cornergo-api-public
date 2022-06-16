const service = require('./service')
const { mapBaseController } = require('../../base/controller')

const getQueryDocs = async (req, res, next) => {
  try {
    // await service.syncBsaleDtesByCount()

    const { query, select, sort, pagination } = req.body

    // const { docs, count } = await service.getQueryDocs(
    //   query,
    //   select,
    //   sort,
    //   pagination
    // )

    const { docs, count } = await service.syncBsaleDtesByDate(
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

const syncBsaleDte = async (req, res, next) => {
  try {
    const { id } = req.params

    const docUpdated = await service.syncBsaleDte(id)

    res.status(200).send({ doc: docUpdated })
  } catch (error) {
    next(error)
  }
}

// const receiveDte = async (req, res, next) => {
//   try {
//     const { id } = req.params
//     const receiveDte = req.body

//     const receptionDate = await service.receiveDte(id, receiveDte)

//     res.status(200).send({ receptionDate })
//   } catch (error) {
//     next(error)
//   }
// }

module.exports = {
  ...mapBaseController(service),
  getQueryDocs,
  syncBsaleDte
}
