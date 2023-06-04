import Payments from './model.js'
import ClientsService from '../clients/service.js'
import { mapBaseService } from '../../base/service.js'

export default {
  ...mapBaseService(Payments),

  createDoc: async (payment, user) => {
    try {
      const newPayment = new Payments(payment)

      await ClientsService.incBalance(newPayment.client, newPayment.amount)

      return await newPayment.save()
    } catch (error) {
      throw error
    }
  }
}
