const Bsale = require('../../apis/bsale')
const Haulmer = require('../../apis/haulmer')
const { mapBaseService } = require('../../base/service')
const ReceivedDtes = require('./model')
const ProvidersService = require('../providers/service')
const SuppliesService = require('../supplies/service')
const ProductsService = require('../products/service')
const CompaniesService = require('../companies/service')
const UpdatesService = require('../updates/service')
const Sii = require('../../tools/sii')
const Statistic = require('../../tools/statistic')
const moment = require('moment')
const chalk = require('chalk')

const ReceivedDtesService = mapBaseService(ReceivedDtes)

const insertBsaleData = (provider, bsaleDte) => {
  const emissionDate = new Date(
    moment.unix(bsaleDte.emissionDate).add(4, 'hours').format('YYYY-MM-DD') +
      'T04:00:00.000Z'
  )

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
    pdfUrl: bsaleDte.urlPdf ? bsaleDte.urlPdf : null,
    xmlUrl: bsaleDte.urlXml ? bsaleDte.urlXml : null
  }

  if (provider) {
    dte.expirationDate = moment(emissionDate).add(provider.payTimeLimit, 'days')
    dte.provider = provider._id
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
        rate: Sii.taxes[tax.TipoImp] ? Sii.taxes[tax.TipoImp].rate : 1,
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
      discountRate: Item.DescuentoPct ? Item.DescuentoPct : 0,
      discountAmount: Item.DescuentoMonto ? Item.DescuentoMonto : 0,
      netAmount: Item.PrcItem,
      taxCode: Item.CodImpAdic,
      taxRate: Sii.taxes[Item.CodImpAdic] ? Sii.taxes[Item.CodImpAdic].rate : 0,
      taxAmount: Sii.taxes[Item.CodImpAdic]
        ? parseInt((Sii.taxes[Item.CodImpAdic].rate * Item.MontoItem) / 100)
        : 0,
      exempt: Item.IndExe != null,
      subtotal: Item.MontoItem
    }

    if (Item.CdgItem) {
      // Item.CdgItem.forEach(dteCode => {
      //   if (dteCode.TpoCodigo == 'EAN13') {
      //     newItem.code = dteCode.VlrCodigo
      //     newItem.sku = newItem.sku ? newItem.sku : dteCode.VlrCodigo
      //   } else {
      //     newItem.sku = dteCode.VlrCodigo
      //   }
      // })
      newItem.sku = Item.CdgItem[0].VlrCodigo
      const ean = Item.CdgItem.find(c => ['EAN', 'EAN13'].includes(c.TpoCodigo))
      newItem.code = ean ? ean.VlrCodigo : null
    } else {
      newItem.sku = Item.NmbItem
    }

    dte.items.push(newItem)
  }

  const skus = dte.items.reduce((acc, curr) => [...acc, curr.sku], [])
  const matchedSupplies = await SuppliesService.findDocs({
    providerRut: dte.providerRut,
    sku: { $in: skus }
  })

  const itemsDistinctAlias = []

  for (item of dte.items) {
    let supply = await matchedSupplies.find(s => s.sku == item.sku)

    if (!supply) {
      supply = await SuppliesService.createSupplyByItem(
        dte.provider,
        dte.providerAlias,
        dte.providerRut,
        item
      )
    } else if (item.code) {
      supply.code = item.code
      supply.save()
    } // provisorio

    item.supply = supply._id
    if (supply.providerAlias) {
      itemsDistinctAlias.push(supply.providerAlias)
    }
  }

  const inferedAlias = Statistic.getMode(itemsDistinctAlias)
  dte.providerAlias = inferedAlias || dte.providerAlias

  return dte
}

const syncBsaleDtesByDate = async (query, select, sort, pagination) => {
  const bsaleDtes = await Bsale.findByDate(query.date.value)
  const dbDtes = await ReceivedDtesService.getQueryDocs(query, null, sort, null)
  console.log('Sync DTEs:', `${dbDtes.count} / ${bsaleDtes.length}`)

  const bsaleDtesWithXml = bsaleDtes.filter(dte => dte.urlXml)
  const dbDtesWithXml = dbDtes.docs.filter(dte => dte.xmlUrl)

  console.log(
    'Sync XML:',
    `${dbDtesWithXml.length} / ${bsaleDtesWithXml.length}`
  )

  if (
    dbDtes.count < bsaleDtes.length ||
    dbDtesWithXml.length < bsaleDtesWithXml.length
  ) {
    const newDtes = []

    for (bsaleDte of bsaleDtes) {
      let existsDte = dbDtes.docs.find(dte => dte.bsaleId == bsaleDte.id)

      if (existsDte) {
        if (existsDte.xmlUrl) {
          continue
        } else {
          if (bsaleDte.urlXml) {
            existsDte.pdfUrl = bsaleDte.urlPdf
            existsDte.xmlUrl = bsaleDte.urlXml

            const xmlData = await Bsale.getXmlData(
              existsDte.xmlUrl,
              existsDte.number
            )

            existsDte = await insertXmlData(existsDte, xmlData)

            await ReceivedDtes.findByIdAndUpdate(
              { _id: existsDte._id },
              existsDte
            )

            console.log(
              `%s ${existsDte.providerName} ${existsDte.number} ${existsDte.bsaleId}`,
              chalk.blue('XML')
            )
            continue
          }
        }
      } else {
        const provider = await ProvidersService.findDoc({
          rut: bsaleDte.clientCode
        })

        let newDte = insertBsaleData(provider, bsaleDte)

        if (newDte.xmlUrl) {
          const xmlData = await Bsale.getXmlData(newDte.xmlUrl, newDte.number)

          newDte = await insertXmlData(newDte, xmlData)

          console.log(
            `%s ${newDte.providerName} ${newDte.number} ${newDte.bsaleId}`,
            chalk.greenBright('NEW')
          )
        } else {
          console.log(
            `%s ${newDte.providerName} ${newDte.number} ${newDte.bsaleId}`,
            chalk.yellow('SIN XML')
          )
        }

        newDtes.push(newDte)
      }
    }
    await ReceivedDtes.insertMany(newDtes, { ordered: false })

    return await ReceivedDtesService.getQueryDocs(
      query,
      select,
      sort,
      pagination
    )
  }
  return dbDtes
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

      const updatedDte = await ReceivedDtes.findOneAndUpdate(
        { bsaleId: id },
        newDte,
        {
          new: true
        }
      )

      await CompaniesService.incBsaleOffset()

      return updatedDte
    }
  } catch (error) {
    throw error
  }
}

const syncHaulmerDtesByDate = async (query, select, sort, pagination) => {
  const haulmerDtes = await Haulmer.getDtes(query.date.value)
  const dbDtes = await ReceivedDtesService.getQueryDocs(query, null, sort, null)

  console.log('Sync DTEs:', `${dbDtes.count} / ${haulmerDtes.length}`)
  const dbDtesWithoutXml = dbDtes.docs.filter(dte => dte.items.length)
  console.log('Sync XML:', `${dbDtesWithoutXml.length} / ${dbDtes.count}`)

  if (dbDtes.count < haulmerDtes.length || !dbDtesWithoutXml.length) {
    const newDtes = []
    for (haulmerDte of haulmerDtes) {
      let existsDte = dbDtes.docs.find(dte => dte.number == haulmerDte.Folio)
      if (existsDte) {
        if (existsDte.items.length) {
          continue
        } else {
          const newDte = await Haulmer.getDte(
            existsDte.providerRut,
            existsDte.number
          )

          if (newDte.items.length) {
            newDte.hasXML = true
            await ReceivedDtes.findByIdAndUpdate({ _id: existsDte._id }, newDte)

            console.log(
              `%s ${existsDte.providerName} ${existsDte.number}`,
              chalk.blue('XML')
            )
          }

          continue
        }
      } else {
        const providerRut = `${haulmerDte.RUTEmisor}-${haulmerDte.DV}`

        const provider = await ProvidersService.findDoc({
          rut: providerRut
        })

        const newDte = await Haulmer.getDte(providerRut, haulmerDte.Folio)

        if (newDte.items.length) newDte.hasXML = true

        if (provider) {
          newDte.providerId = provider._id
          newDte.providerAlias = provider.alias

          if (!newDte.expirationDate) {
            newDte.expirationDate = moment(newDte.emissionDate).add(
              provider.payTimeLimit,
              'days'
            )
          }
        }

        const skus = newDte.items.reduce((acc, curr) => [...acc, curr.sku], [])
        const matchedSupplies = await SuppliesService.findDocs({
          providerRut,
          sku: { $in: skus }
        })

        const itemsDistinctAlias = []

        for (item of newDte.items) {
          let supply = await matchedSupplies.find(s => s.sku == item.sku)

          if (!supply) {
            supply = await SuppliesService.createSupplyByItem(
              newDte.provider,
              newDte.providerAlias,
              newDte.providerRut,
              item
            )
          } else if (item.code) {
            supply.code = item.code
            supply.save()
          } // provisorio

          item.supply = supply._id
          if (supply.providerAlias) {
            itemsDistinctAlias.push(supply.providerAlias)
          }
        }

        const inferedAlias = Statistic.getMode(itemsDistinctAlias)
        newDte.providerAlias = inferedAlias || newDte.providerAlias

        console.log(JSON.stringify(newDte, null, 4))

        newDtes.push(newDte)
      }
    }
    await ReceivedDtes.insertMany(newDtes, { ordered: false })
    return await ReceivedDtesService.getQueryDocs(
      query,
      select,
      sort,
      pagination
    )
  }
  return dbDtes
}

const getDoc = async id => {
  try {
    const receivedDte = await ReceivedDtes.findById(id)
      .populate({
        path: 'items.supply',
        populate: { path: 'product' }
      })
      .populate('provider')
      .lean()

    return receivedDte
  } catch (error) {
    throw error
  }
}

const replaceDoc = async (id, doc) => {
  doc.receptionDate = new Date()

  // console.log({ doc })

  try {
    for (item of doc.items) {
      const { supply } = item
      const { product } = supply

      // provisorio
      supply.name = item.name

      if (supply.autoPackageQty) {
        supply.packageQuantity = supply.multipler
      }

      supply.lastReceive = {
        quantity: supply.units,
        date: doc.receptionDate
      }

      if (supply.autoCost) {
        supply.shippingCost = supply.calcShippingCost
      }

      if (product) {
        if (!product.providers.includes(supply.providerAlias)) {
          product.providers.push(supply.providerAlias)
        }

        product.lastReceive = doc.receptionDate

        product.cost = supply.cost
        if (supply.autoCost) {
          product.cost = supply.calcCost
          supply.cost = supply.calcCost
        }

        if (product.autoStock) {
          product.stock = product.calcStock
        }

        if (product.autoPrice) {
          console.log(product.name, product.price, product.calcPrice)
          if (product.price != product.calcPrice) {
            await UpdatesService.createDoc(
              null,
              'products',
              product._id,
              'price',
              { price: product.price },
              { price: product.calcPrice }
            )
          }
          product.price = product.calcPrice
        } else {
          product.marginRate = product.calcMargin
        }

        supply.product = product

        await ProductsService.replaceDoc(product._id, product)
      }
      item.supply = supply
      await SuppliesService.replaceDoc(supply._id, supply)
    }
    await ReceivedDtes.findByIdAndUpdate(id, doc, { new: true })
    return await getDoc(id)
  } catch (error) {
    throw error
  }
}

const updateDocsForNewProvider = async newProvider => {
  await ReceivedDtes.updateMany(
    { providerRut: newProvider.rut },
    { providerId: newProvider._id, providerAlias: newProvider.alias }
  )
}

module.exports = {
  ...ReceivedDtesService,
  syncHaulmerDtesByDate,
  syncBsaleDtesByDate,
  syncBsaleDte,
  getDoc,
  replaceDoc,
  updateDocsForNewProvider,
  filterDtesByAdmin: dtes => {
    return dtes.filter(dte => dte.provider)
  }
}
