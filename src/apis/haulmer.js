const axios = require('axios')
const moment = require('moment')
const Sii = require('../tools/sii')
const chalk = require('chalk')

const { HAULMER_APIKEY } = process.env

const Haulmer = axios.create({
  baseURL: 'https://api.haulmer.com/v2/dte'
  // baseURL: 'https://dev-api.haulmer.com/v2/dte'
})
Haulmer.defaults.headers.common['apikey'] = HAULMER_APIKEY
// Haulmer.defaults.headers.common['apikey'] = '928e15a2d14d4a6292345f04960f4bd3' //dev

const factura = {
  response: ['FOLIO'],
  dte: {
    Encabezado: {
      IdDoc: {
        TipoDTE: 33,
        Folio: 0,
        FchEmis: moment().format('YYYY-MM-DD')
      },
      Emisor: {
        RUTEmisor: '76795561-8',
        RznSoc: 'HAULMER SPA',
        GiroEmis:
          'VENTA AL POR MENOR POR CORREO, POR INTERNET Y VIA TELEFONICA',
        Acteco: '479100',
        DirOrigen: 'ARTURO PRAT 527   CURICO',
        CmnaOrigen: 'Curicó'
      },
      Receptor: {
        RUTRecep: '76430498-5',
        RznSocRecep: 'HOSTY SPA',
        GiroRecep: 'ACTIVIDADES DE CONSULTORIA DE INFORMATIC',
        DirRecep: 'ARTURO PRAT 527 3 pis OF 1',
        CmnaRecep: 'Curicó'
      }
    }
  }
}

const boleta = {
  response: ['FOLIO', 'TIMBRE'],
  dte: {
    Encabezado: {
      IdDoc: {
        TipoDTE: 39,
        Folio: 0,
        FchEmis: moment().format('YYYY-MM-DD'),
        IndServicio: 3
      },
      Emisor: {
        // RUTEmisor: '76795561-8',
        // RznSocEmisor: 'HAULMER SPA',
        // GiroEmisor:
        //   'VENTA AL POR MENOR POR CORREO, POR INTERNET Y VIA TELEFONICA',
        // DirOrigen: 'ARTURO PRAT 527   CURICO',
        // CmnaOrigen: 'Curicó'
        RUTEmisor: '76260131-1',
        RznSocEmisor: 'SERVICIOS DE INGENIERIA BIGVISION SPA',
        GiroEmisor:
          'VENTA AL POR MENOR DE ALIMENTOS EN COMERCIOS ESPECIALIZADOS',
        DirOrigen: 'FREIRE 1698, CONCEPCION',
        CmnaOrigen: 'CONCEPCION'
      },
      Receptor: {
        RUTRecep: '66666666-6'
      }
    }
  }
}

function logError(error) {
  console.error(
    '[HAULMER ERROR]',
    error.response ? JSON.stringify(error.response.data, null, 4) : error
  )
  throw error
}

const getDtesByPage = async (date, page) => {
  try {
    console.time('[getDtes]')
    const response = await Haulmer.post('document/received', {
      Page: page,
      TipoDTE: {
        eq: 33
      },
      FchEmis: {
        eq: date
      }
    })
    console.timeEnd('[getDtes]')

    if (!response.data) {
      return {
        currPage: 1,
        lastPage: 1,
        dtes: []
      }
    } else {
      return {
        currPage: response.data.current_page,
        lastPage: response.data.last_page,
        dtes: response.data.data
      }
    }
  } catch (error) {
    console.error(
      error.response ? JSON.stringify(error.response.data, null, 4) : error
    )
  }
}

module.exports = {
  emitFactura: async items => {
    try {
      const Totales = {
        MntNeto: 0,
        MntExe: 0,
        TasaIVA: 19,
        IVA: 0,
        MntTotal: 0
      }

      const Detalle = []
      let line = 1
      for (item of items) {
        const PrcItem = item.exempt ? item.price : Math.round(item.price / 1.19)
        const MontoItem = Math.round(PrcItem * item.quantity)

        Detalle.push({
          NroLinDet: line,
          NmbItem: item.name,
          QtyItem: item.quantity,
          PrcItem,
          MontoItem,
          IndExe: item.exempt
        })
        line++

        if (item.exempt) {
          Totales.MntExe += MontoItem
        } else {
          Totales.MntNeto += MontoItem
          Totales.IVA += Math.round(MontoItem * 0.19)
        }
        Totales.MntTotal += Math.round(item.price * item.quantity)
      }

      factura.dte.Detalle = Detalle
      factura.dte.Encabezado.Totales = Totales

      const response = await Haulmer.post('document', factura)

      return {
        number: response.data.FOLIO,
        ted: response.data.TIMBRE
      }
    } catch (error) {
      logError(error)
    }
  },

  emitBoleta: async items => {
    try {
      const Totales = {
        MntNeto: 0,
        MntExe: 0,
        IVA: 0,
        MntTotal: 0
      }

      const itemsBAT = []
      for (item of items) {
        if (item.batPrice) {
          itemsBAT.push({
            name: item.name,
            price: item.batPrice,
            quantity: item.quantity,
            exempt: true
          })
          itemsBAT.push({
            name: 'MONTO AFECTO CIGARROS',
            price: item.price - item.batPrice,
            quantity: item.quantity,
            exempt: false
          })
        } else {
          itemsBAT.push(item)
        }
      }

      const Detalle = []
      let line = 1
      for (item of itemsBAT) {
        const itemAmount = item.price * item.quantity

        Detalle.push({
          NroLinDet: line,
          NmbItem: item.name,
          QtyItem: item.quantity,
          PrcItem: item.price,
          MontoItem: Math.round(itemAmount),
          IndExe: item.exempt
        })
        line++

        if (item.exempt) {
          Totales.MntExe += itemAmount
        } else {
          const MntNeto = itemAmount / 1.19
          Totales.MntNeto += MntNeto
          Totales.IVA += MntNeto * 0.19
        }
        Totales.MntTotal += item.price * item.quantity
      }

      Totales.MntNeto = Math.round(Totales.MntNeto)
      Totales.MntExe = Math.round(Totales.MntExe)
      Totales.IVA = Math.round(Totales.IVA)
      Totales.MntTotal = Math.round(Totales.MntTotal)

      boleta.dte.Detalle = Detalle
      boleta.dte.Encabezado.Totales = Totales

      console.log(boleta.dte)

      console.time('[emitBoleta]')
      const response = await Haulmer.post('document', boleta)
      console.timeEnd('[emitBoleta]')

      return {
        number: response.data.FOLIO,
        ted: response.data.TIMBRE,
        token: response.data.TOKEN,
        netAmount: Totales.MntNeto,
        taxAmount: Totales.IVA,
        exemptAmount: Totales.MntExe,
        totalAmount: Totales.MntTotal
      }
    } catch (error) {
      logError(error)
    }
  },

  getDtes: async date => {
    let page = 1
    let dtesResponse = await getDtesByPage(date, page)
    const haulmerDtes = dtesResponse.dtes
    page++

    while (page <= dtesResponse.lastPage) {
      dtesResponse = await getDtesByPage(date, page)
      haulmerDtes.push(...dtesResponse.dtes)
      page++
    }

    return haulmerDtes
  },

  getDte: async (rut, number) => {
    try {
      console.time('[getDte]')
      const response = await Haulmer.get(`document/${rut}/33/${number}/json`)
      console.timeEnd('[getDte]')

      const dte = response.data.json
      // console.log(JSON.stringify(dte, null, 4))
      const { IdDoc, Emisor, Totales } = dte.Encabezado

      const emissionDate = new Date(
        moment(IdDoc.FchEmis).add(4, 'hours').format('YYYY-MM-DD') +
          'T04:00:00.000Z'
      )
      const expirationDate = IdDoc.FchVenc
        ? new Date(
            moment(IdDoc.FchVenc).add(4, 'hours').format('YYYY-MM-DD') +
              'T04:00:00.000Z'
          )
        : null

      const taxes = []
      if (Totales.ImptoReten) {
        Totales.ImptoReten.forEach(tax => {
          taxes.push({
            code: tax.TipoImp,
            rate: Sii.taxes[tax.TipoImp] ? Sii.taxes[tax.TipoImp].rate : 1,
            amount: tax.MontoImp
          })
        })
      }

      const items = []
      if (dte.Detalle) {
        for (const Item of dte.Detalle) {
          const newItem = {
            line: Item.NroLinDet,
            sku: null,
            code: null,
            name: Item.NmbItem,
            description: Item.DscItem,
            quantity: Item.QtyItem,
            unit: Item.UnmdItem,
            discountRate: Item.DescuentoPct || 0,
            discountAmount: Item.DescuentoMonto || 0,
            netAmount: Item.PrcItem,
            taxCode: Item.CodImpAdic,
            taxRate: Sii.taxes[Item.CodImpAdic]
              ? Sii.taxes[Item.CodImpAdic].rate
              : 0,
            taxAmount: Sii.taxes[Item.CodImpAdic]
              ? parseInt(
                  (Sii.taxes[Item.CodImpAdic].rate * Item.MontoItem) / 100
                )
              : 0,
            exempt: Item.IndExe != undefined,
            subtotal: Item.MontoItem
          }

          if (!(Item.CdgItem instanceof Array)) {
            Item.CdgItem = [Item.CdgItem]
          }

          if (Item.CdgItem) {
            newItem.sku = Item.CdgItem[0].VlrCodigo
            const ean = Item.CdgItem.find(c =>
              ['EAN', 'EAN13'].includes(c.TpoCodigo)
            )
            newItem.code = ean ? ean.VlrCodigo : null
          } else {
            newItem.sku = Item.NmbItem
          }

          items.push(newItem)
        }

        console.log(
          `%s ${Emisor.RznSoc} ${IdDoc.Folio}`,
          chalk.greenBright('NEW')
        )
      } else {
        console.log(
          `%s ${Emisor.RznSoc} ${IdDoc.Folio}`,
          chalk.yellow('NO XML')
        )
      }

      return {
        number: IdDoc.Folio,
        dteType: IdDoc.TipoDTE,
        dteTypeName: Sii.dteTypeNames[IdDoc.TipoDTE],

        emissionDate,
        expirationDate,

        providerName: Emisor.RznSoc,
        providerRut: Emisor.RUTEmisor,

        items,

        hasXML: !!items.length,

        taxes,
        netAmount: Totales.MntNeto,
        exemptAmount: Totales.MntExe,
        ivaAmount: Totales.IVA,
        totalAmount: Totales.MntTotal,
        paymentMethod: Sii.paymentMethods[IdDoc.FmaPago] || 'Contado'
      }
    } catch (error) {
      logError(error)
    }
  }
}
