const Bsale = require('../../apis/bsale')
const { mapBaseService } = require('../../base/service')
const ReceivedDtes = require('./model')
const ProvidersService = require('../providers/service')
const SuppliesService = require('../supplies/service')
const Sii = require('../../tools/sii')

const insertBsaleData = async dte => {
  const provider = await ProvidersService.findDoc({ rut: dte.clientCode })

  return {
    number: dte.number,
    dteType: dte.codeSii,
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
  const { Documento } = xmlData
  const { IdDoc, Totales } = Documento.Encabezado

  dte.expirationDate = IdDoc.FchVenc ? IdDoc.FchVenc : null

  dte.paymentMethod = Sii.paymentMethods[IdDoc.FmaPago]

  if (Totales.ImptoReten) {
    Totales.ImptoReten.forEach(tax => {
      dte.taxes.push({
        code: tax.TipoImp,
        rate: Sii.taxes[tax.TipoImp].rate,
        amount: tax.MontoImp
      })
    })
  }

  for (const Item of Documento.Detalle) {
    const newItem = {
      line: Item.NroLinDet,
      sku: null,
      code: null,
      supply: null,
      name: Item.NmbItem,
      description: Item.DscItem,
      quantity: Item.QtyItem,
      unit: Item.UnmdItem,
      discountRate: Item.DescuentoPct,
      discountAmount: Item.DescuentoMonto,
      netAmount: Item.PrcItem,
      taxCode: Item.CodImpAdic,
      taxRate: Sii.taxes[Item.CodImpAdic] ? Sii.taxes[Item.CodImpAdic].rate : 0,
      taxAmount: Sii.taxes[Item.CodImpAdic]
        ? parseInt(Sii.taxes[Item.CodImpAdic].rate * Item.PrcItem)
        : 0,
      isExempt: Item.IndExe != null,
      subtotal: Item.MontoItem
    }

    if (Item.CdgItem) {
      Item.CdgItem.forEach(dteCode => {
        if (dteCode.TpoCodigo == 'EAN13') {
          newItem.code = dteCode.VlrCodigo
          newItem.sku = newItem.sku ? newItem.sku : dteCode.VlrCodigo
        } else {
          newItem.sku = dteCode.VlrCodigo
        }
      })
    } else {
      newItem.sku = Item.NmbItem
    }

    let supply = await SuppliesService.findDoc({
      provider: dte.provider._id,
      $or: [{ sku: newItem.sku }, { code: newItem.code }]
    })
    if (!supply) {
      supply = await SuppliesService.createSupplyByItem(dte.provider, newItem)
    }
    newItem.supply = supply._id

    dte.items.push(newItem)
  }
  return dte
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
        // console.log(bsaleDte)
        let newDte = await insertBsaleData(bsaleDte)

        // console.log(newDte)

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
  ...mapBaseService(ReceivedDtes),
  syncBsaleDtes
}
