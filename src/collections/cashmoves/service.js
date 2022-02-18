const Model = require('./model')
const { mapBaseService } = require('../../base/service')

const getDocs = async () => {
  try {
    const lastOpenCashMoves = await Model.findOne({
      moveType: 'Inicio de Caja'
    }).sort({ createdAt: -1 })

    return await Model.find({
      createdAt: { $gte: lastOpenCashMoves.createdAt }
    })
  } catch (error) {
    throw error
  }
}

module.exports = {
  ...mapBaseService(Model),
  getDocs
}
