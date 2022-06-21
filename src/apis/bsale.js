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

  const posDataToBsale = {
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

  // let nAffects = 0
  // let nExcepts = 0

  // for (product of pos.items) {
  //   posDataToBsale.details.push({
  //     comment: product.name,
  //     quantity: product.quantity,
  //     netUnitValue: product.isExempt ? product.price : product.price / 1.19,
  //     taxId: product.isExempt ? '[]' : '[1]'
  //   })
  //   if (product.isExempt) nExcepts++
  //   else nAffects++
  // }

  // if (nAffects == 0 && nExcepts > 0) {
  //   posDataToBsale.codeSii = siiDteTypes['Boleta Exenta']
  // }

  for (product of pos.items) {
    if (product.isExempt) {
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
      posDataToBsale.details.push({
        comment: product.name,
        quantity: product.quantity,
        netUnitValue: product.price / 1.19,
        taxId: '[1]'
      })
    }
  }

  console.log(posDataToBsale)
  const response = await BsaleApi.post('documents.json', posDataToBsale)
  const dteBsale = response.data

  const dte = {
    number: dteBsale.number,
    dteType: posDataToBsale.codeSii,
    dteTypeName: siiDteTypesNames[posDataToBsale.codeSii],
    emissionDate: today.toDate(),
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

  return dte

  // const response = {
  //   number: Math.floor(Math.random() * 1000),
  //   dteType: posDataToBsale.codeSii,
  //   dteTypeName: siiDteTypesNames[posDataToBsale.codeSii],
  //   emissionDate: today.toDate(),
  //   sellerName: pos.sellerName,
  //   client: pos.client,

  //   items: pos.items,

  //   netAmount: posDataToBsale.details.reduce(
  //     (acc, curr) => acc + Math.round(curr.netUnitValue * curr.quantity),
  //     0
  //   ),
  //   taxAmount: posDataToBsale.details.reduce(
  //     (acc, curr) =>
  //       acc +
  //       (curr.taxId == '[1]' ? Math.round(curr.netUnitValue * 0.19) : 0) *
  //         curr.quantity,
  //     0
  //   ),
  //   exemptAmount: posDataToBsale.details.reduce(
  //     (acc, curr) =>
  //       acc +
  //       (curr.taxId == '[]' ? Math.round(curr.netUnitValue) : 0) *
  //         curr.quantity,
  //     0
  //   ),
  //   totalAmount: pos.items.reduce(
  //     (acc, curr) => acc + Math.round(curr.price * curr.quantity),
  //     0
  //   ),

  //   pays: pos.pays,
  //   totalPay: pos.totalPay,
  //   changeAmount: pos.changeAmount,

  //   ted: '<TED version="1.0">',

  //   // ted: '<TED version="1.0"><DD><RE>76260131-1</RE><TD>39</TD><F>438531</F><FE>2022-04-13</FE><RR>66666666-6</RR><RSR>sin cliente</RSR><MNT>200</MNT><IT1>CHOCMAN BLACK</IT1><CAF version="1.0"><DA><RE>76260131-1</RE><RS>SERVICIOS DE INGENIERIA BIGVISION SPA</RS><TD>39</TD><RNG><D>400001</D><H>500000</H></RNG><FA>2021-12-24</FA><RSAPK><M>xYXAtfLMacMS5iugzBZDnUvo6hSez8tvtC4+AtAw7/Gz/yt7sBCy2H4iX/fEiedz3G+0VeOIVRiGG42FmIL+nw==</M><E>Aw==</E></RSAPK><IDK>300</IDK></DA><FRMA algoritmo="SHA1withRSA">IS/G1rlcF3n/2nCEVBx7a8pGtxXV5gEYfBAVK4O24WX8wXt09BXCphzPImMFH86UtEbjHUnSKyvHJX/tjueKPQ==</FRMA></CAF><TSTED>2022-04-12T22:41:13</TSTED></DD><FRMT algoritmo="SHA1withRSA">wbmddhePGAHoV02PRbObJSMVQwy4HMoE17cVOqm/9zO+N3I7YA1dKfEoyDU+2RQulzMklJ1cN5EPWFZCZQYa9Q==</FRMT></TED>',

  //   bsaleId: Math.floor(Math.random() * 1000),
  //   pdfUrl: 'https://app2.bsale.cl/view/12271/29e7853a0051.pdf?sfd=99',
  //   xmlUrl: 'https://api.bsale.cl/v1/12271/files/29e7853a0051.xml'
  // }

  // return response
}

module.exports = {
  count,
  find,
  findOne,
  findByDate,
  getXmlData,
  postDte
}
