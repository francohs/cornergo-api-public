const Supplies = require('./model')
const { mapBaseService } = require('../../base/service')

const createSupplyByItem = async (provider, item) => {
  try {
    return await Supplies.create({
      provider: provider._id,
      providerAlias: provider.alias,
      sku: item.sku,
      code: item.code,
      product: null,
      unitCode: null,
      name: item.name,
      unit: item.unit,
      netAmount: item.netAmount,
      taxCode: item.taxCode,
      taxRate: item.taxRate,
      discountRate: item.discountRate,
      isExempt: item.isExempt
    })
  } catch (error) {
    throw error
  }
}

module.exports = {
  ...mapBaseService(Supplies),
  createSupplyByItem
}
