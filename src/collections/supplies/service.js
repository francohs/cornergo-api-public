const Supplies = require('./model')
const ProductsService = require('../products/service')
const UpdatesService = require('../updates/service')
const { mapBaseService } = require('../../base/service')

const createSupplyByItem = async (
  providerId,
  providerAlias,
  providerRut,
  item
) => {
  try {
    return await Supplies.create({
      provider: providerId,
      providerAlias,
      providerRut,
      sku: item.sku,
      code: item.code,
      product: null,
      productCode: null,
      name: item.name,
      unit: item.unit,
      netAmount: item.netAmount,
      taxCode: item.taxCode,
      taxRate: item.taxRate,
      discountRate: item.discountRate,
      exempt: item.exempt,
      lastReceive: { quantity: item.quantity, date: Date.now }
    })
  } catch (error) {
    throw error
  }
}

async function getSuppliesByProductsIds(productsIds) {
  return await Supplies.find({
    product: { $in: productsIds }
  }).lean()
}

module.exports = {
  ...mapBaseService(Supplies),
  createSupplyByItem,
  getSuppliesByProductsIds,
  updateDoc: async (user, store, id, mod) => {
    try {
      const field = Object.keys(mod)[0]
      const doc = await Supplies.findByIdAndUpdate(id, mod).lean()
      await UpdatesService.createDoc(user, store, id, field, doc, mod)
      doc[field] = mod[field]

      if (field == 'cost') {
        await ProductsService.updateDoc(user, 'products', doc.product, mod)
      }
      return doc
    } catch (error) {
      throw error
    }
  }
}
