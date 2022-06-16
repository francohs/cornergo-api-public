const Bsale = require('../../apis/bsale')
const { mapBaseService } = require('../../base/service')
const ReceivedDtes = require('./model')
const ProvidersService = require('../providers/service')
const SuppliesService = require('../supplies/service')
const ProductsService = require('../products/service')
const CompaniesService = require('../companies/service')
const Sii = require('../../tools/sii')
const Statistic = require('../../tools/statistic')
const moment = require('moment')
const chalk = require('chalk')

const ReceivedDtesService = mapBaseService(ReceivedDtes)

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

  const itemsDistinctAlias = []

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

    const distinctAlias = await ProvidersService.getDistinctAliasByRut(
      dte.providerRut
    )

    let supply = await SuppliesService.findDoc({
      providerAlias: { $in: distinctAlias },
      sku: newItem.sku
    })

    if (!supply) {
      supply = await SuppliesService.createSupplyByItem(
        dte.provider,
        dte.providerAlias,
        newItem
      )
    } else if (newItem.code) {
      supply.code = newItem.code
      supply.save()
    } // provisorio

    newItem.supply = supply._id
    if (supply.providerAlias) {
      itemsDistinctAlias.push(supply.providerAlias)
    }

    dte.items.push(newItem)
  }

  dte.providerAlias = Statistic.getMode(itemsDistinctAlias)

  return dte
}

const syncBsaleDtesByDate = async (query, select, sort, pagination) => {
  const bsaleDtes = await Bsale.findByDate(query.date.value)
  const dbDtes = await ReceivedDtesService.getQueryDocs(
    query,
    undefined,
    sort,
    pagination
  )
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
            chalk.yellow('NO XML')
          )
        }

        newDtes.push(newDte)
      }
    }
    await ReceivedDtes.insertMany(newDtes, { ordered: false })

    return await ReceivedDtesService.getQueryDocs(
      query,
      undefined,
      sort,
      pagination
    )
  }
  return dbDtes
}

const syncBsaleDtesByCount = async () => {
  try {
    while (true) {
      const bsaleDtesCount = await Bsale.count()
      const dbDtesCount = await ReceivedDtes.countDocuments()
      console.log(`Sync bsale Dtes: ${dbDtesCount} / ${bsaleDtesCount}`)
      if (dbDtesCount >= bsaleDtesCount) break

      const bsaleDtes = await Bsale.find(dbDtesCount)
      const newDtes = []

      for (bsaleDte of bsaleDtes) {
        const provider = await ProvidersService.findDoc({
          rut: bsaleDte.clientCode
        })

        let newDte = insertBsaleData(provider, bsaleDte)

        if (newDte.xmlUrl) {
          const existsDte = await ReceivedDtes.findOne({
            bsaleId: newDte.bsaleId
          })

          if (existsDte && existsDte.xmlUrl) {
            await CompaniesService.incBsaleOffset()
            continue
          }

          const xmlData = await Bsale.getXmlData(newDte.xmlUrl, newDte.number)
          newDte = await insertXmlData(newDte, xmlData)

          if (existsDte) {
            await ReceivedDtes.findByIdAndUpdate({ _id: existsDte._id }, newDte)
            await CompaniesService.incBsaleOffset()
            continue
          }
        }
        newDtes.push(newDte)
      }
      await ReceivedDtes.insertMany(newDtes, { ordered: false })
    }
  } catch (error) {
    console.log({ error })
    throw error
  }
}

const syncBsaleDtesById = async () => {
  try {
    const lastDbDte = await ReceivedDtes.find().sort({ bsaleId: -1 }).limit(1)
    let lastBsaleId = lastDbDte[0] ? lastDbDte[0].bsaleId : 11881

    let idAttempts = 0
    while (true) {
      lastBsaleId++

      console.log(await Bsale.count())

      const lastBsaleDte = await Bsale.findOne(lastBsaleId)
      if (!lastBsaleDte) {
        if (idAttempts <= 0) {
          idAttempts++
          console.log(lastBsaleId, 'not found')
          continue
        } else break
      }
      idAttempts = 0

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

const updateDoc = async (id, doc) => {
  doc.receptionDate = new Date()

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

      if (!supply.autoCost) {
        supply.shippingCost = supply.calcShippingCost
      }

      if (product) {
        product.provider = supply.providerAlias

        product.lastReceive = doc.receptionDate

        if (supply.autoCost) {
          product.cost = supply.calcCost
          supply.cost = supply.calcCost
        }

        if (product.autoStock) {
          product.stock = product.calcStock
        }

        if (product.autoPrice) {
          product.price = product.calcPrice
        } else {
          product.marginRate = product.calcMargin
        }

        // supply.product = product._id
        supply.product = product
        await ProductsService.updateDoc(product._id, product)
      }
      // item.supply = supply._id
      item.supply = supply
      await SuppliesService.updateDoc(supply._id, supply)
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
  syncBsaleDtesByDate,
  syncBsaleDtesById,
  syncBsaleDtesByCount,
  syncBsaleDte,
  getDoc,
  updateDoc,
  updateDocsForNewProvider
}
