const Model = require('./model')
const { mapBaseService } = require('../../base/service')

module.exports = {
  ...mapBaseService(Model)
}
