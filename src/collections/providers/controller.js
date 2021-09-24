const service = require('./service')
const { mapBaseController } = require('../../base/controller.base')

module.exports = {
  ...mapBaseController(service)
}
