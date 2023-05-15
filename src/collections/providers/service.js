const Providers = require('./model')
const { mapBaseService } = require('../../base/service')

const createDoc = async doc => {
  try {
    const newProvider = new Providers(doc)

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

module.exports = {
  ...mapBaseService(Providers),
  createDoc,
  getDistinctAliasByRut
}
