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

  getPayAmounts: async dates => {
    try {
      const query = {
        emissionDate: {
          $gte: dates.openDate,
          $lte: dates.closeDate
        }
      }

      const emittedDtes = await EmittedDtes.find(query)

      console.log(query)

      const amounts = {
        Efectivo: 0,
        'Tarjeta de Debito': 0,
        'Tarjeta de Credito': 0,
        nDebit: 0,
        nCredit: 0,
        Transferencia: 0,
        'Credito Cliente': 0,
        change: 0,
        total: 0
      }

      // emittedDtes.forEach(dte => console.log(dte.emissionDate))

      emittedDtes.forEach(dte => {
        dte.pays.forEach(pay => {
          amounts[pay.payType] += pay.amount
          if (pay.payType == 'Tarjeta de Debito') amounts.nDebit += 1
          if (pay.payType == 'Tarjeta de Credito') amounts.nCredit += 1
        })
        amounts.change += dte.changeAmount
        amounts.total += dte.totalAmount
      })

      const response = {
        dtesQty: emittedDtes.length,
        cash: amounts['Efectivo'] - amounts.change,
        debit: amounts['Tarjeta de Debito'],
        credit: amounts['Tarjeta de Credito'],
        transfer: amounts['Tarjeta de Credito'],
        clientCredit: amounts['Credito Cliente'],
        nDebit: amounts.nDebit,
        nCredit: amounts.nCredit,
        total: amounts.total
      }

      console.log(response)

      return response
    } catch (error) {
      throw error
    }
  }
}
