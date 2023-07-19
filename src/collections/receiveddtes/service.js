import ReceivedDtes from './model.js'
import SuppliesService from '../supplies/service.js'
import ProductsService from '../products/service.js'
import OrdersService from '../orders/service.js'
import UpdatesService from '../updates/service.js'
import momentTool from '../../tools/moment.js'
import { mapBaseService } from '../../base/service.js'

const ReceivedDtesService = mapBaseService(ReceivedDtes)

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
    for (let dte of othersDtes) {
      for (let item of dte.items) {
        receivedItems.push({
          sku: item.sku,
          name: item.name,
          quantity: item.quantity,
          unit: item.unit
        })
      }
    }

    console.log({ receivedDte })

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

      for (let orderedItem of orderedItems) {
        if (
          !receivedItems.find(
            receivedItem => receivedItem.sku == orderedItem.sku
          )
        ) {
          noReceivedItems.push(orderedItem)
        }
      }
      for (let receivedItem of receivedItems) {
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
    for (let item of doc.items) {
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

export default {
  ...ReceivedDtesService,
  getDoc,
  replaceDoc,
  updateDocsForNewProvider,
  filterDtesByAdmin
}
