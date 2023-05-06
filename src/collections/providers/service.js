const Providers = require('./model')
// const { updateDocsForNewProvider } = require('../receiveddtes/service')
const { mapBaseService } = require('../../base/service')
// const moment = require('moment')
// moment.locale('es')

const createDoc = async doc => {
  try {
    const newProvider = new Providers(doc)

    // await updateDocsForNewProvider(newProvider)
    // recibeddtes da error por importar en circulo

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
    .select('alias orderDays lastOrder checkStock noReceivedDtes')
    .sort({ alias: 1 })
    .lean()

  // const today = moment()
  // const weekday = today.weekday()

  // for (let day = 0; day < 5; day++) {
  //   const addDays = day >= weekday ? day - weekday : 7 + day - weekday
  //   const newDay = today.clone().add(addDays, 'days')
  //   // .format('DD-MM-YYYY')
  //   console.log(newDay.format('dddd').replace('é', 'e'))
  // }

  const orderDays = {
    lunes: [],
    martes: [],
    miercoles: [],
    jueves: [],
    viernes: [],
    sabado: []
  }

  for (let provider of providers) {
    for (let day of provider.orderDays) {
      orderDays[day].push(provider)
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
