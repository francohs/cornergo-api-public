const Supplies = require('./model')
const { mapBaseService } = require('../../base/service')

const createSupplyByItem = async (providerId, provierAlias, item) => {
  try {
    return await Supplies.create({
      provider: providerId,
      providerAlias: provierAlias,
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
      isExempt: item.isExempt,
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
  getSuppliesByProductsIds
}
