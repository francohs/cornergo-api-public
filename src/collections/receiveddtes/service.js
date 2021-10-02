const Bsale = require('../../apis/bsale')
const { mapBaseService } = require('../../base/service')
const ReceivedDtes = require('./model')
const Providers = require('../providers/model')
const Sii = require('../../tools/sii')

const insertBsaleData = async dte => {
  const provider = await Providers.findOne({ rut: dte.clientCode })

  return {
    number: parseInt(dte.number),
    dteType: parseInt(dte.codeSii),
    dteTypeName: Sii.dteTypeNames[dte.codeSii],

    emissionDate: new Date(dte.emissionDate * 1000),
    expirationDate: null,
    receptionDate: null,

    provider: {
      _id: provider ? provider._id : null,
      alias: provider ? provider.alias : null,
      rut: dte.clientCode,
      name: dte.clientActivity.toUpperCase()
    },

    items: [],

    taxes: [],
    netAmount: parseInt(dte.netAmount),
    exemptAmount: parseInt(dte.exemptAmount),
    ivaAmount: parseInt(dte.ivaAmount),
    totalAmount: parseInt(dte.totalAmount),
    paymentMethod: null,

    bsale: {
      id: parseInt(dte.id),
      month: parseInt(dte.month),
      year: parseInt(dte.year),
      idUrl: dte.href,
      pdfUrl: dte.urlPdf,
      xmlUrl: dte.urlXml
    },
    timestamp: new Date()
  }
}

const insertXmlData = async (dte, xmlData) => {
  dte.expirationDate = xmlData.IdDoc.FchVenc
  dte.paymentMethod = Sii.paymentMethods[xmlData.IdDoc.FmaPago]

  if (xmlData.Totales.ImptoReten) {
    xmlData.Totales.ImptoReten.forEach(tax => {
      dte.taxes.push({
        code: tax.TipoImp,
        rate: Sii.taxes[tax.TipoImp].rate,
        amount: tax.MontoImp
      })
    })
  }

  for (const Item of DTE.Documento.Detalle) {
    dte.items.push({
      supply: 'kj3ml2mo2m32k3lom2ll',
      line: Detalle.NroLinDet,
      sku: string,
      code: string,
      name: string,
      description: string,
      quantity: number,
      unit: string,
      discountRate: number,
      discountAmount: number,
      discountUnitAmount: number,
      netAmount: number,
      taxCode: number,
      taxRate: number,
      taxAmount: number,
      subtotal: number
    })
  }
}

const syncBsaleDtes = async () => {
  try {
    const bsaleDtesCount = await Bsale.count()

    while (true) {
      const dbDtesCount = await ReceivedDtes.countDocuments()
      console.log(`Sync bsale Dtes: ${dbDtesCount} / ${bsaleDtesCount}`)
      if (dbDtesCount >= bsaleDtesCount) break

      const bsaleDtes = await Bsale.find(dbDtesCount)
      const newDtes = []

      for (bsaleDte of bsaleDtes) {
        let newDte = insertBsaleData(bsaleDte)

        if (newDte.bsale.xmlUrl) {
          const xmlData = await Bsale.getXmlData(
            newDte.bsale.xmlUrl,
            newDte.number
          )
          newDte = await insertXmlData(newDte, xmlData)
        }
        newDtes.push(newDte)
      }
      await ReceivedDtes.insertMany(newDtes)
    }
  } catch (error) {
    throw error
  }
}

module.exports = {
  ...mapBaseService(Model)
}
