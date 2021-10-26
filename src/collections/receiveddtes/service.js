const Bsale = require('../../apis/bsale')
const { mapBaseService } = require('../../base/service')
const ReceivedDtes = require('./model')
const ProvidersService = require('../providers/service')
const SuppliesService = require('../supplies/service')
const Sii = require('../../tools/sii')
const moment = require('moment')

const insertBsaleData = (provider, bsaleDte) => {
  const emissionDate = new Date(bsaleDte.emissionDate * 1000)

  const dte = {
    number: bsaleDte.number,
    dteType: bsaleDte.codeSii,
    dteTypeName: Sii.dteTypeNames[bsaleDte.codeSii],

    emissionDate,
    expirationDate: null,
    receptionDate: null,

    providerId: null,
    providerAlias: null,
    providerName: bsaleDte.clientActivity,
    providerRut: bsaleDte.clientCode,

    items: [],

    taxes: [],
    netAmount: bsaleDte.netAmount,
    exemptAmount: bsaleDte.exemptAmount,
    ivaAmount: bsaleDte.ivaAmount,
    totalAmount: bsaleDte.totalAmount,
    paymentMethod: null,

    bsaleId: bsaleDte.id,
    pdfUrl: bsaleDte.urlPdf,
    xmlUrl: bsaleDte.urlXml
  }

  if (provider) {
    dte.expirationDate = moment(emissionDate).add(provider.payTimeLimit, 'days')
    dte.providerId = provider._id
    dte.providerAlias = provider.alias
    dte.paymentMethod = provider.paymentMethod
  }

  return dte
}

const insertXmlData = async (dte, xmlData) => {
  const { Documento } = xmlData
  const { IdDoc, Totales } = Documento.Encabezado

  dte.expirationDate = IdDoc.FchVenc ? IdDoc.FchVenc : dte.expirationDate
  dte.paymentMethod = Sii.paymentMethods[IdDoc.FmaPago]
    ? Sii.paymentMethods[IdDoc.FmaPago]
    : dte.paymentMethod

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

const syncBsaleDtes = async () => {
  try {
    const lastDbDte = await ReceivedDtes.find().sort({ bsaleId: -1 }).limit(1)
    let lastBsaleId = lastDbDte[0] ? lastDbDte[0].bsaleId : 11881

    while (true) {
      lastBsaleId++

      const lastBsaleDte = await Bsale.findOne(lastBsaleId)
      if (!lastBsaleDte) break

      const provider = await ProvidersService.findDoc({
        rut: lastBsaleDte.clientCode
      })

      let newDte = insertBsaleData(provider, lastBsaleDte)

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

const syncBsaleDte = async id => {
  try {
    console.log(`Sync bsale Dte id: ${id}`)
    const bsaleDte = await Bsale.findOne(id)

    if (bsaleDte.urlXml) {
      const provider = await ProvidersService.findDoc({
        rut: bsaleDte.clientCode
      })
      let newDte = insertBsaleData(provider, bsaleDte)

      const xmlData = await Bsale.getXmlData(newDte.xmlUrl, newDte.number)
      newDte = await insertXmlData(newDte, xmlData)

      return await ReceivedDtes.findOneAndUpdate({ bsaleId: id }, newDte, {
        new: true
      })
    }
  } catch (error) {
    throw error
  }
}

module.exports = {
  ...mapBaseService(ReceivedDtes),
  syncBsaleDtes,
  syncBsaleDte
}
