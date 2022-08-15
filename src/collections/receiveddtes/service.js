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

async function getDocsByDate(date) {
  return await ReceivedDtes.find({
    emissionDate: {
      $gte: date + 'T04:00:00.000Z',
      $lte: moment(date).add(1, 'day').format('YYYY-MM-DD') + 'T03:59:59.999Z'
    }
  })
}

async function syncHaulmerDtesByDate(date) {
  console.log({ date })
  const haulmerDtes = await Haulmer.getDtes(date)
  const dbDtes = await getDocsByDate(date)

  console.log('Sync DTEs:', `${dbDtes.length} / ${haulmerDtes.length}`)
  const dbDtesWithoutXml = dbDtes.filter(dte => dte.items.length)
  console.log('Sync XML:', `${dbDtesWithoutXml.length} / ${dbDtes.length}`)

  if (dbDtes.length < haulmerDtes.length || !dbDtesWithoutXml.length) {
    const newDtes = []
    for (haulmerDte of haulmerDtes) {
      let existsDte = dbDtes.find(dte => dte.number == haulmerDte.Folio)
      if (existsDte) {
        if (existsDte.items.length) {
          continue
        } else {
          const newDte = await Haulmer.getDte(
            existsDte.providerRut,
            existsDte.number
          )

          if (newDte.items.length) {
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
  }
}

async function syncHaulmerDtes() {
  let days = 2
  while (days >= 0) {
    const date = moment().subtract(days, 'day').format('YYYY-MM-DD')
    await syncHaulmerDtesByDate(date)
    days--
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
  syncHaulmerDtes,
  syncHaulmerDtesByDate,
  getDoc,
  replaceDoc,
  updateDocsForNewProvider,
  filterDtesByAdmin: dtes => {
    return dtes.filter(dte => dte.provider)
  }
}
