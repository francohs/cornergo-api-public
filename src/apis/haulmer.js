import axios from 'axios'
import moment from 'moment'
import NodeRSA from 'node-rsa'
import CAFS from '../collections/cafs/model.js'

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
        FchEmis: moment().subtract(3, 'hours').format('YYYY-MM-DD')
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
        FchEmis: moment().subtract(3, 'hours').format('YYYY-MM-DD'),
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
}

export default {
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
      for (let item of items) {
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
      for (let item of items) {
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
      for (let item of itemsBAT) {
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

      // console.time('[emitBoleta]')
      // const response = await Haulmer.post('document', boleta)
      // console.timeEnd('[emitBoleta]')

      // return {
      //   number: response.data.FOLIO,
      //   ted: response.data.TIMBRE,
      //   token: response.data.TOKEN,
      //   netAmount: Totales.MntNeto,
      //   taxAmount: Totales.IVA,
      //   exemptAmount: Totales.MntExe,
      //   totalAmount: Totales.MntTotal
      // }

      const caf = await CAFS.findOne()
      caf.currentNumber++
      await caf.save()

      const now = moment()
      const FE = now.format('YYYY-MM-DD')
      const TSTED = now.format('YYYY-MM-DDThh:mm:ss')
      const MNT = Totales.MntTotal
      const IT1 = items[0].name

      const DD = `<DD><RE>76260131-1</RE><TD>39</TD><F>${caf.currentNumber}</F><FE>${FE}</FE><RR>66666666-6</RR><RSR>66666666-6</RSR><MNT>${MNT}</MNT><IT1>${IT1}</IT1>${caf.caf}<TSTED>${TSTED}</TSTED></DD>`

      const rsaSign = new NodeRSA()
      rsaSign.importKey(caf.privateKey, 'pkcs1-private')
      rsaSign.setOptions({ signingScheme: 'sha1' })

      const FRMT = rsaSign.sign(DD, 'base64', 'base64')

      const TED = `<TED version="1.0">${DD}<FRMT algoritmo="SHA1withRSA">${FRMT}</FRMT></TED>`

      const response = {
        number: caf.currentNumber,
        ted: TED,
        netAmount: Totales.MntNeto,
        taxAmount: Totales.IVA,
        exemptAmount: Totales.MntExe,
        totalAmount: Totales.MntTotal
      }
      console.log(response)

      return response
    } catch (error) {
      logError(error)
    }
  }
}
