const Haulmer = require('../../apis/haulmer')
const { mapBaseService } = require('../../base/service')
const ReceivedDtes = require('./model')
const ProvidersService = require('../providers/service')
const SuppliesService = require('../supplies/service')
const ProductsService = require('../products/service')
const OrdersService = require('../orders/service')
const UpdatesService = require('../updates/service')
const Statistic = require('../../tools/statistic')
const moment = require('moment')
const momentTool = require('../../tools/moment')
const chalk = require('chalk')

const ReceivedDtesService = mapBaseService(ReceivedDtes)

async function getDocsByDate(date) {
  return await ReceivedDtes.find({
    emissionDate: momentTool.getMongoDateQuery(date)
  })
}

async function countNotReceived(providerAlias) {
  return await ReceivedDtes.find({
    providerAlias,
    emissionDate: { $gte: moment().subtract(1, 'week') },
    receptionDate: { $exists: false },
    dteType: 33
  }).count()
}

async function insertSupplies(dte) {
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
    }
    // else if (item.code) {
    //   supply.code = item.code
    //   supply.save()
    // } // provisorio

    item.supply = supply._id
    if (supply.providerAlias) {
      itemsDistinctAlias.push(supply.providerAlias)
    }
  }

  const inferedAlias = Statistic.getMode(itemsDistinctAlias)
  if (inferedAlias) dte.providerAlias = inferedAlias

  return dte
}

async function syncHaulmerDtesByDate(date) {
  console.log({ date })
  const haulmerDtes = await Haulmer.getDtes(date)
  const dbDtes = await getDocsByDate(date)

  console.log('Sync DTEs:', `${dbDtes.length} / ${haulmerDtes.length}`)
  const dbDtesWithoutXml = dbDtes.filter(dte => !dte.items.length)
  console.log(
    'Sync XML:',
    `${dbDtes.length - dbDtesWithoutXml.length} / ${dbDtes.length}`
  )

  if (dbDtes.length < haulmerDtes.length || dbDtesWithoutXml.length) {
    const newDtes = []
    for (haulmerDte of haulmerDtes) {
      let existsDte = dbDtes.find(dte => dte.number == haulmerDte.Folio)
      if (existsDte) {
        if (existsDte.items.length) {
          continue
        } else {
          let newDte = await Haulmer.getDte(
            existsDte.providerRut,
            existsDte.dteType,
            existsDte.number
          )

          if (newDte.items && newDte.items.length) {
            newDte = await insertSupplies(newDte)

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

        let newDte = await Haulmer.getDte(
          providerRut,
          haulmerDte.TipoDTE,
          haulmerDte.Folio
        )

        if (provider) {
          newDte.provider = provider._id
          newDte.providerAlias = provider.alias

          if (!newDte.expirationDate) {
            newDte.expirationDate = moment(newDte.emissionDate).add(
              provider.payTimeLimit,
              'days'
            )
          }
        }

        if (newDte.items.length) {
          newDte = await insertSupplies(newDte)

          console.log(
            `%s ${newDte.providerName} ${newDte.number}`,
            chalk.greenBright('NEW')
          )
        } else {
          console.log(
            `%s ${newDte.providerName} ${newDte.number}`,
            chalk.yellow('NO XML')
          )
        }

        // console.log(JSON.stringify(newDte, null, 4))

        newDtes.push(newDte)
      }
    }
    await ReceivedDtes.insertMany(newDtes, { ordered: false })
  }
}

async function syncHaulmerDtes() {
  console.log(new Date().toString())
  let days = 5
  while (days >= -1) {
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

    const othersDtes = await ReceivedDtes.find({
      providerAlias: receivedDte.providerAlias,
      emissionDate: momentTool.getMongoDateQuery(receivedDte.emissionDate)
    })

    const receivedItems = []
    for (dte of othersDtes) {
      for (item of dte.items) {
        receivedItems.push({
          sku: item.sku,
          name: item.name,
          quantity: item.quantity,
          unit: item.unit
        })
      }
    }

    const lastOrder = await OrdersService.getLastOrder(receivedDte.provider._id)

    const noReceivedItems = []
    const noOrderedItems = []

    if (lastOrder) {
      const orderedItems = lastOrder.items.reduce((acc, item) => {
        return [
          ...acc,
          {
            sku: item.supply.sku,
            name: item.supply.name,
            quantity: item.quantity,
            unit: item.supply.unit
          }
        ]
      }, [])

      for (orderedItem of orderedItems) {
        if (
          !receivedItems.find(
            receivedItem => receivedItem.sku == orderedItem.sku
          )
        ) {
          noReceivedItems.push(orderedItem)
        }
      }
      for (receivedItem of receivedItems) {
        if (
          !orderedItems.find(
            orderedItem => receivedItem.sku == orderedItem.sku
          ) &&
          receivedItem.sku != '9999'
        ) {
          noOrderedItems.push(receivedItem)
        }
      }
    }

    return { ...receivedDte, noReceivedItems, noOrderedItems }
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

      if (supply.autoCost) {
        supply.shippingCost = supply.calcShippingCost
      }

      supply.lastReceived = {
        quantity: item.quantity,
        updatedAt: doc.receptionDate
      }

      if (product) {
        if (
          supply.providerAlias &&
          !product.providers.includes(supply.providerAlias)
        ) {
          product.providers.push(supply.providerAlias)
        }

        product.lastReceived = {
          providerAlias: supply.providerAlias,
          quantity: item.quantity,
          unit: supply.unit,
          packageQuantity: supply.packageQuantity,
          updatedAt: doc.receptionDate
        }

        product.cost = supply.cost
        if (supply.autoCost) {
          product.cost = supply.calcCost
          supply.cost = supply.calcCost
        }

        if (product.autoStock) {
          product.stock = product.calcStock
        }

        if (product.autoPrice) {
          // console.log(product.name, product.price, product.calcPrice)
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
    { provider: newProvider._id, providerAlias: newProvider.alias }
  )
}

function filterDtesByAdmin(dtes) {
  return dtes.filter(dte => dte.provider)
}

module.exports = {
  ...ReceivedDtesService,
  syncHaulmerDtes,
  countNotReceived,
  syncHaulmerDtesByDate,
  getDoc,
  replaceDoc,
  updateDocsForNewProvider,
  filterDtesByAdmin
}
