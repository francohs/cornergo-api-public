import moment from 'moment'
import EmittedDtes from './model.js'
import Clients from '../clients/model.js'
import ProductsService from '../products/service.js'
import SalesService from '../sales/service.js'
import CafsService from '../cafs/service.js'
import SII from '../../tools/sii.js'
import { mapBaseService } from '../../base/service.js'

async function getPayments(dates) {
  try {
    const query = {
      emissionDate: {
        $gte: dates.openDate,
        $lte: dates.closeDate
      }
    }

    const emittedDtes = await EmittedDtes.find(query)

    console.log(query)

    const payments = {
      Efectivo: {
        count: 0,
        amount: 0
      },
      'Tarjeta de Debito': {
        count: 0,
        amount: 0
      },
      'Tarjeta de Credito': {
        count: 0,
        amount: 0
      },
      Transferencia: {
        count: 0,
        amount: 0
      },
      'Credito Cliente': {
        count: 0,
        amount: 0
      },
      totalSales: {
        count: 0,
        amount: 0
      }
    }

    let change = 0
    let totalMargin = 0

    emittedDtes.forEach(dte => {
      dte.pays.forEach(pay => {
        payments[pay.payType].count += 1
        payments[pay.payType].amount += pay.amount
      })
      change += dte.changeAmount
      totalMargin += dte.totalMargin || 0
      payments.totalSales.amount += dte.totalAmount
    })

    payments['Efectivo'].amount -= change
    payments.totalSales.count = emittedDtes.length

    const response = {
      cash: payments['Efectivo'],
      debit: payments['Tarjeta de Debito'],
      credit: payments['Tarjeta de Credito'],
      transfer: payments['Transferencia'],
      clientCredit: payments['Credito Cliente'],
      totalSales: payments.totalSales,
      totalMargin
    }

    console.log(response)

    return response
  } catch (error) {
    throw error
  }
}

export default {
  ...mapBaseService(EmittedDtes),

  getDoc: async id => {
    try {
      return await EmittedDtes.findById(id).populate('client')
    } catch (error) {
      throw error
    }
  },

  generateDte: async pos => {
    try {
      const dte = {
        number: null,
        dteType: SII.dteTypeCodes[pos.dteType],
        dteTypeName: pos.dteType,
        emissionDate: new Date(),
        sellerName: pos.sellerName,
        client: pos.client || null,

        items: pos.items,

        netAmount: pos.items.reduce(
          (acc, curr) => acc + Math.round((curr.price / 1.19) * curr.quantity),
          0
        ),
        taxAmount: pos.items.reduce(
          (acc, curr) =>
            acc +
            (curr.exempt
              ? Math.round((curr.price / 1.19) * 0.19 * curr.quantity)
              : 0),
          0
        ),
        exemptAmount: pos.items.reduce(
          (acc, curr) =>
            acc + (curr.exempt ? Math.round(curr.price * curr.quantity) : 0),
          0
        ),
        totalAmount: pos.items.reduce(
          (acc, curr) => acc + Math.round(curr.price * curr.quantity),
          0
        ),
        totalMargin: null,

        pays: pos.pays,
        totalPay: pos.totalPay,
        changeAmount: pos.changeAmount,

        ted: null,
        token: null
      }

      if (
        !pos.client ||
        (pos.client && pos.client.dteType == 'Boleta Electronica')
      ) {
        const { currentNumber, TED } = await CafsService.getTED(
          dte.items[0].name,
          dte.totalAmount
        )

        dte.number = currentNumber
        dte.ted = TED
      }

      // en createDoc
      // restar balance cliente
      // salvar dte
      // incrementar number

      if (dte.client) {
        newDoc.client.balance -= newDoc.totalAmount
      }

      return dte
    } catch (error) {
      throw error
    }
  },

  createDte: async dte => {
    try {
      let totalMargin = 0
      for (let item of dte.items) {
        ProductsService.addSale(item)

        const total = Math.round(item.price * item.quantity)
        const margin = total - item.cost * item.quantity
        totalMargin += margin

        SalesService.createDoc({
          product: item.product,
          code: item.code,
          name: item.name,
          quantity: item.quantity,
          cost: item.cost,
          price: item.price,
          total,
          margin
        })
      }
      dte.totalMargin = totalMargin

      if (dte.client) {
        await Clients.findByIdAndUpdate(dte.client._id, {
          balance: dte.client.balance
        })
      }

      await EmittedDtes.create(dte)
      await CafsService.incrementNumber()

      return true
    } catch (error) {
      throw error
    }
  },

  getPayments,

  getSalesByDate: async date => {
    const openDate = new Date(date + 'T03:00:00.000Z')
    const closeDate = new Date(
      moment(date).add(1, 'day').format('YYYY-MM-DD') + 'T02:59:59.999Z'
    )

    const totals = await getPayments({ openDate, closeDate })

    const docs = await EmittedDtes.aggregate([
      {
        $match: {
          emissionDate: {
            $gte: openDate,
            $lte: closeDate
          }
        }
      },
      {
        $project: {
          hour: {
            $dateToString: {
              format: '%H:00',
              date: '$emissionDate',
              timezone: 'America/Santiago'
            }
          },
          totalAmount: 1
        }
      },
      {
        $group: {
          _id: '$hour',
          count: { $sum: 1 },
          total: { $sum: '$totalAmount' },
          average: { $avg: '$totalAmount' }
        }
      },
      {
        $project: {
          _id: 0,
          hour: '$_id',
          count: '$count',
          total: '$total',
          average: { $round: '$average' }
        }
      },
      { $sort: { hour: 1 } }
    ])

    return {
      docs,
      totals
    }
  }
}
