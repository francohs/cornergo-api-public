const Model = require('./model')
const { mapBaseService } = require('../../base/service.base')

module.exports = {
  ...mapBaseService(Model)
}
