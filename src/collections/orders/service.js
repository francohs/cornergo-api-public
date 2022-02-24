const Model = require('./model')
const ProvidersService = require('../providers/service')
const { mapBaseService } = require('../../base/service')

const getDocs = async () => {
  return await ProvidersService.getDocsByDayOrder()
}

module.exports = {
  ...mapBaseService(Model),
  getDocs
}
