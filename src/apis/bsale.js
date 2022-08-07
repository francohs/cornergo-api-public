const axios = require('axios')
const moment = require('moment')
const { XMLParser } = require('fast-xml-parser')
const xmlParser = new XMLParser()
const SII = require('../tools/sii')

const { BSALE_TOKEN } = process.env

const BSALE_API_URL = 'https://api.bsale.cl/v1/'
const BsaleApi = axios.create({ baseURL: BSALE_API_URL })
BsaleApi.defaults.headers.common['access_token'] = BSALE_TOKEN
BsaleApi.defaults.headers.common['Accept'] = 'application/json'
BsaleApi.defaults.headers.common['Content-Type'] = 'application/json'
const CompaniesService = require('../collections/companies/service')

const bsalePayTypes = {
  Efectivo: 1,
  'Tarjeta de Credito': 2,
  'Nota de Credito - Devolucion': 3,
  'Credito Cliente': 4,
  Cheque: 5,
  'Tarjeta de Debito': 6,
  'Abono Cliente': 7,
  Transferencia: 8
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
      NmbItem: Item.NmbItem ? Item.NmbItem.toString().toUpperCase() : null,
      QtyItem: Item.QtyItem
        ? Number.isInteger(parseFloat(Item.QtyItem))
          ? parseInt(Item.QtyItem)
          : parseFloat(Item.QtyItem)
        : 1,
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
  const unixDate = moment(moment().format('YYYY-MM-DD')).unix()

  const posDataToBsale = {
    codeSii: SII.dteTypeCodes[pos.dteType],
    emissionDate: unixDate,
    expirationDate: unixDate,
    officeId: 1,
    declareSii: 1,
    details: [],
    payments: pos.pays.map(pay => ({
      paymentTypeId: bsalePayTypes[pay.payType],
      amount: pay.amount,
      recordDate: unixDate
    }))
  }

  for (product of pos.items) {
    if (product.batPrice > 0) {
      posDataToBsale.details.push({
        comment: product.name,
        quantity: product.quantity,
        netUnitValue: product.batPrice,
        taxId: '[]'
      })
      posDataToBsale.details.push({
        comment: 'MONTO AFECTO CIGARROS',
        quantity: product.quantity,
        netUnitValue: (product.price - product.batPrice) / 1.19,
        taxId: '[1]'
      })
    } else {
      if (product.exempt) {
        posDataToBsale.details.push({
          comment: product.name,
          quantity: product.quantity,
          netUnitValue: product.price,
          taxId: '[]'
        })
      } else {
        posDataToBsale.details.push({
          comment: product.name,
          quantity: product.quantity,
          netUnitValue: product.price / 1.19,
          taxId: '[1]'
        })
      }
    }
  }

  // console.log(posDataToBsale)

  const response = await BsaleApi.post('documents.json', posDataToBsale)
  return response.data
}

module.exports = {
  count,
  find,
  findOne,
  findByDate,
  getXmlData,
  postDte
}
