const Providers = require('./model')
const ReceivedDtesService = require('../receiveddtes/model')
const { mapBaseService } = require('../../base/service')

const createDoc = async doc => {
  try {
    const newProvider = new Providers(doc)

    await ReceivedDtesService.updateDocsForNewProvider(newProvider)

    return await newProvider.save()
  } catch (error) {
    throw error
  }
}

const getDistinctAliasByRut = async rut => {
  try {
    return await Providers.distinct('alias', { rut })
  } catch (error) {
    throw error
  }
}

const getDocsByDayOrder = async () => {
  const providers = await Providers.find({ active: true })
    .select('alias orderDays lastOrder')
    .sort({ alias: 1 })
    .lean()

  const orderDays = {
    lunes: [],
    martes: [],
    miercoles: [],
    jueves: [],
    viernes: []
  }

  for (let provider of providers) {
    for (let day of provider.orderDays) {
      orderDays[day].push({
        _id: provider._id,
        alias: provider.alias,
        lastOrder: provider.lastOrder
      })
    }
  }

  return orderDays
}

module.exports = {
  ...mapBaseService(Providers),
  createDoc,
  getDistinctAliasByRut,
  getDocsByDayOrder
}
