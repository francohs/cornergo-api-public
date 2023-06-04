import Providers from './model.js'
import { mapBaseService } from '../../base/service.js'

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

export default {
  ...mapBaseService(Providers),
  createDoc,
  getDistinctAliasByRut
}
