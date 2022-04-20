const axios = require('axios')
const moment = require('moment')
const { XMLParser } = require('fast-xml-parser')
const xmlParser = new XMLParser()

const { BSALE_TOKEN } = process.env

const BSALE_API_URL = 'https://api.bsale.cl/v1/'
const BsaleApi = axios.create({ baseURL: BSALE_API_URL })
BsaleApi.defaults.headers.common['access_token'] = BSALE_TOKEN
BsaleApi.defaults.headers.common['Accept'] = 'application/json'
BsaleApi.defaults.headers.common['Content-Type'] = 'application/json'
const CompaniesService = require('../collections/companies/service')

const siiDteTypes = {
  Boleta: 39,
  'Boleta Exenta': 41
}

const siiDteTypesNames = {
  39: 'Boleta Electronica',
  41: 'Boleta Exenta Electronica'
}

const bsalePayTypes = {
  Efectivo: 1,
  'Tarjeta de Credito': 2,
  'Nota de Credito - Devolucion': 3,
  'Credito Cliente': 4,
  Cheque: 5,
  'Tarjeta de Debito': 6,
  'Abono Cliente': 7,
  'Transferencia Electronica': 8
}

const count = async () => {
  const response = await BsaleApi.get('third_party_documents/count.json')
  console.log('Bsale count', response.data.count)

  const company = await CompaniesService.getCompany()

  return response.data.count - company.bsaleOffset
}

const find = async offset => {
  const company = await CompaniesService.getCompany()

  const response = await BsaleApi.get('third_party_documents.json', {
    params: { offset: offset + company.bsaleOffset }
  })
  return response.data.items
}

const findOne = async id => {
  try {
    const response = await BsaleApi.get(`third_party_documents/${id}.json`)
    return response.data
  } catch (e) {
    return null
  }
}

const findByDate = async date => {
  const response = await BsaleApi.get('third_party_documents.json', {
    params: { emissiondate: moment(date).unix() }
  })
  return response.data.items
}

const getXmlData = async (xmlUrl, number) => {
  // const xmlData = fs.readFileSync(xmlUrl)
  const xmlData = (await axios.get(xmlUrl)).data
  let { DTE } = xmlParser.parse(xmlData.toString()).EnvioDTE.SetDTE

  // fs.writeFileSync('./outputs/mutli_dte.json', JSON.stringify(parseData, null, 2))

  if (DTE instanceof Array) {
    DTE = DTE.find(dte => {
      return dte.Documento.Encabezado.IdDoc.Folio == number
    })
  }

  if (DTE.Documento.Encabezado.Totales.ImptoReten) {
    const { ImptoReten } = DTE.Documento.Encabezado.Totales
    if (!(ImptoReten instanceof Array)) {
      DTE.Documento.Encabezado.Totales.ImptoReten = [ImptoReten]
    }
  }

  const { Detalle } = DTE.Documento
  if (!(Detalle instanceof Array)) {
    DTE.Documento.Detalle = [Detalle]
  }

  DTE.Documento.Detalle = DTE.Documento.Detalle.map(Item => {
    if (Item.CdgItem && !(Item.CdgItem instanceof Array)) {
      Item.CdgItem = [Item.CdgItem]
    }

    return {
      NroLinDet: Item.NroLinDet ? parseInt(Item.NroLinDet) : null,
      CdgItem: Item.CdgItem
        ? Item.CdgItem.map(CdgItem => {
            return {
              TpoCodigo: CdgItem.TpoCodigo || null,
              VlrCodigo: CdgItem.VlrCodigo || null
            }
          })
        : null,
      NmbItem: Item.NmbItem ? Item.NmbItem.toUpperCase() : null,
      QtyItem: Item.QtyItem ? parseInt(Item.QtyItem) : null,
      UnmdItem: Item.UnmdItem ? Item.UnmdItem.toString().toUpperCase() : null,
      PrcItem: Item.PrcItem ? parseInt(Item.PrcItem) : null,
      DescuentoPct: Item.DescuentoPct ? parseFloat(Item.DescuentoPct) : null,
      DescuentoMonto: Item.DescuentoMonto
        ? parseInt(Item.DescuentoMonto)
        : null,
      CodImpAdic: Item.CodImpAdic ? parseInt(Item.CodImpAdic) : null,
      MontoItem: Item.MontoItem ? parseInt(Item.MontoItem) : null,
      IndExe: Item.IndExe ? parseInt(Item.IndExe) : null
    }
  })

  return DTE
}

const postDte = async pos => {
  const today = moment()
  const unixToday = today.unix()

  const dteDataToBsale = {
    codeSii: siiDteTypes[pos.dteType],
    emissionDate: unixToday,
    expirationDate: unixToday,
    officeId: 1,
    declareSii: 1,
    details: [],
    payments: pos.pays.map(pay => ({
      paymentTypeId: bsalePayTypes[pay.payType],
      amount: pay.payAmount,
      recordDate: unixToday
    }))
  }

  let nAffects = 0
  let nExcepts = 0

  for (product of pos.items) {
    dteDataToBsale.details.push({
      comment: product.name,
      quantity: product.quantity,
      netUnitValue: product.isExempt ? product.price : product.price / 1.19,
      taxId: product.isExempt ? '[]' : '[1]'
    })
    if (product.isExempt) nExcepts++
    else nAffects++
  }

  if (nAffects == 0 && nExcepts > 0) {
    dteDataToBsale.codeSii = siiDteTypes['Boleta Exenta']
  }

  console.log(dteDataToBsale)

  const response = await BsaleApi.post('documents.json', dteDataToBsale)
  const dteBsale = response.data

  return {
    number: dteBsale.number,
    dteType: dteDataToBsale.codeSii,
    dteTypeName: siiDteTypesNames[dteDataToBsale.codeSii],
    emissionDate: today.toDate(),
    sellerName: pos.sellerName,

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

module.exports = {
  count,
  find,
  findOne,
  findByDate,
  getXmlData,
  postDte
}
