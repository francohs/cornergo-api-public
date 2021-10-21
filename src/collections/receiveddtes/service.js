const Bsale = require('../../apis/bsale')
const { mapBaseService } = require('../../base/service')
const ReceivedDtes = require('./model')
const ProvidersService = require('../providers/service')
const SuppliesService = require('../supplies/service')
const Sii = require('../../tools/sii')
const moment = require('moment')

const insertBsaleData = async dte => {
  const provider = await ProvidersService.findDoc({ rut: dte.clientCode })

  return {
    number: dte.number,
    dteType: dte.codeSii,
    dteTypeName: Sii.dteTypeNames[dte.codeSii],

    emissionDate: new Date(dte.emissionDate * 1000),
    expirationDate: null,
    receptionDate: null,

    providerId: provider ? provider._id : null,
    providerAlias: provider ? provider.alias : null,
    providerName: dte.clientActivity,
    providerRut: dte.clientCode,

    items: [],

    taxes: [],
    netAmount: dte.netAmount,
    exemptAmount: dte.exemptAmount,
    ivaAmount: dte.ivaAmount,
    totalAmount: dte.totalAmount,
    paymentMethod: null,

    bsaleId: dte.id,
    pdfUrl: dte.urlPdf,
    xmlUrl: dte.urlXml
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
      provider: dte.providerId,
      $or: [{ sku: newItem.sku }, { code: newItem.code }]
    })
    if (!supply) {
      supply = await SuppliesService.createSupplyByItem(
        dte.providerId,
        dte.providerAlias,
        newItem
      )
    }
    newItem.supply = supply._id

    dte.items.push(newItem)
  }
  return dte
}

const syncBsaleDtesOld = async () => {
  try {
    const bsaleDtesCount = await Bsale.count()

    while (true) {
      const dbDtesCount = await ReceivedDtes.countDocuments()
      console.log(`Sync bsale Dtes: ${dbDtesCount} / ${bsaleDtesCount}`)
      if (dbDtesCount >= bsaleDtesCount) break

      const bsaleDtes = await Bsale.find(dbDtesCount)
      const newDtes = []

      for (bsaleDte of bsaleDtes) {
        let newDte = await insertBsaleData(bsaleDte)

        if (newDte.xmlUrl) {
          const xmlData = await Bsale.getXmlData(newDte.xmlUrl, newDte.number)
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

const syncBsaleDtes = async () => {
  try {
    const lastDbDte = await ReceivedDtes.find().sort({ bsaleId: -1 }).limit(1)
    let lastBsaleId = lastDbDte[0] ? lastDbDte[0].bsaleId : 11881

    while (true) {
      lastBsaleId++

      const lastBsaleDte = await Bsale.findOne(lastBsaleId)
      if (!lastBsaleDte) break

      let newDte = await insertBsaleData(lastBsaleDte)

      if (newDte.xmlUrl) {
        const xmlData = await Bsale.getXmlData(newDte.xmlUrl, newDte.number)
        newDte = await insertXmlData(newDte, xmlData)
      }

      await ReceivedDtes.create(newDte)
      console.log({ bsaleDteCreated: lastBsaleId })
    }
  } catch (error) {
    throw error
  }
}

module.exports = {
  ...mapBaseService(ReceivedDtes),
  syncBsaleDtes
}
