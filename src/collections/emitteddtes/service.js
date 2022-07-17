const EmittedDtes = require('./model')
const { mapBaseService } = require('../../base/service')
const Bsale = require('../../apis/bsale')
const ClientsService = require('../clients/service')
const ProductsService = require('../products/service')
const SalesService = require('../sales/service')
const SII = require('../../tools/sii')
const moment = require('moment')

module.exports = {
  ...mapBaseService(EmittedDtes),

  getDoc: async id => {
    try {
      return await EmittedDtes.findById(id).populate('client')
    } catch (error) {
      throw error
    }
  },

  createDoc: async pos => {
    try {
      let dte

      if (pos.client && pos.client.dteType == 'Interno') {
        dte = {
          number: null,
          dteType: SII.dteTypeCodes[pos.dteType],
          dteTypeName: pos.dteType,
          emissionDate: new Date(),
          sellerName: pos.sellerName,
          client: pos.client || null,

          items: pos.items,

          netAmount: pos.items.reduce(
            (acc, curr) =>
              acc + Math.round((curr.price / 1.19) * curr.quantity),
            0
          ),
          taxAmount: pos.items.reduce(
            (acc, curr) =>
              acc +
              (curr.exempt ? Math.round((curr.price / 1.19) * 0.19) : 0) *
                curr.quantity,
            0
          ),
          exemptAmount: pos.items.reduce(
            (acc, curr) =>
              acc +
              (curr.exempt ? Math.round(curr.price / 1.19) : 0) * curr.quantity,
            0
          ),
          totalAmount: pos.items.reduce(
            (acc, curr) => acc + Math.round(curr.price * curr.quantity),
            0
          ),

          pays: pos.pays,
          totalPay: pos.totalPay,
          changeAmount: pos.changeAmount,

          ted: null,

          bsaleId: null,
          pdfUrl: null,
          xmlUrl: null
        }
      } else {
        const dteBsale = await Bsale.postDte(pos)

        dte = {
          number: dteBsale.number,
          dteType: SII.dteTypeCodes[pos.dteType],
          dteTypeName: pos.dteType,
          emissionDate: new Date(),
          sellerName: pos.sellerName,
          client: pos.client || null,

          items: pos.items,

          netAmount: dteBsale.netAmount,
          taxAmount: dteBsale.taxAmount,
          exemptAmount: dteBsale.exemptAmount,
          totalAmount: dteBsale.totalAmount,

          pays: pos.pays,
          totalPay: pos.totalPay,
          changeAmount: pos.changeAmount,

          ted: dteBsale.ted,

          bsaleId: dteBsale.id,
          pdfUrl: dteBsale.urlPdf,
          xmlUrl: dteBsale.urlXml
        }
      }

      let newDoc = new EmittedDtes(dte)

      if (newDoc.client) {
        newDoc.client = await ClientsService.incBalance(
          newDoc.client,
          -newDoc.totalAmount
        )
      }

      for (item of newDoc.items) {
        ProductsService.addSale(item)

        const total = Math.round(item.price * item.quantity)
        const margin = total - item.cost * item.quantity

        if (pos.client && pos.client.dteType != 'Interno') {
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
      }

      return await newDoc.save()
    } catch (error) {
      throw error
    }
  },

  getPayments: async dates => {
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

      emittedDtes.forEach(dte => {
        dte.pays.forEach(pay => {
          payments[pay.payType].count += 1
          payments[pay.payType].amount += pay.amount
        })
        change += dte.changeAmount
        payments.totalSales.amount += dte.totalAmount
      })

      payments['Efectivo'].amount -= change
      payments.totalSales.count = emittedDtes.length

      const response = {
        cash: payments['Efectivo'],
        debit: payments['Tarjeta de Debito'],
        credit: payments['Tarjeta de Credito'],
        transfer: payments['Tarjeta de Credito'],
        clientCredit: payments['Credito Cliente'],
        totalSales: payments.totalSales
      }

      console.log(response)

      return response
    } catch (error) {
      throw error
    }
  }
}
