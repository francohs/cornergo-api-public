const Payments = require('./model')
const { mapBaseService } = require('../../base/service')
const ClientsService = require('../clients/service')
const CashMovesService = require('../cashmoves/service')

module.exports = {
  ...mapBaseService(Payments),

  createDoc: async (payment, user) => {
    try {
      const newPayment = new Payments(payment)

      await ClientsService.incBalance(newPayment.client, newPayment.amount)

      if (newPayment.payType == 'Efectivo') {
        const client = await ClientsService.getDoc(newPayment.client)

        await CashMovesService.createDoc({
          user: user._id,
          moveType: 'Abono Cliente',
          amount: newPayment.amount,
          description: client.name
        })
      }

      return await newPayment.save()
    } catch (error) {
      throw error
    }
  }
}
