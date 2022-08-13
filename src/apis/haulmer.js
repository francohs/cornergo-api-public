const axios = require('axios')
const moment = require('moment')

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
      console.log(error.response ? error.response.data.error : error)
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
        const MontoItem = Math.round(item.price * item.quantity)

        Detalle.push({
          NroLinDet: line,
          NmbItem: item.name,
          QtyItem: item.quantity,
          PrcItem: item.price,
          MontoItem,
          IndExe: item.exempt
        })
        line++

        if (item.exempt) {
          Totales.MntExe += MontoItem
        } else {
          const MntNeto = Math.round(MontoItem / 1.19)
          Totales.MntNeto += MntNeto
          Totales.IVA += Math.round(MntNeto * 0.19)
        }
        Totales.MntTotal += Math.round(item.price * item.quantity)
      }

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
      console.error(
        '[HAULMER ERROR]',
        error.response ? error.response.data : error
      )
    }
  },

  getDtes: async (date, page) => {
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
      const result = {
        currPage: response.data.current_page,
        lastPage: response.data.last_page,
        dtes: response.data.data
      }
      return result
    } catch (error) {
      console.log(error.response ? error.response.data : error)
    }
  },

  getDte: async (rut, number) => {
    try {
      console.time('[getDte]')
      const response = await Haulmer.get(`document/${rut}/33/${number}/json`)
      console.timeEnd('[getDte]')
      // console.log(JSON.stringify(response.data, null, 4))
    } catch (error) {
      console.log(error.response ? error.response.data : error)
    }
  }
}
