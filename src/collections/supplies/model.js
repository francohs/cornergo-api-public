const mongoose = require('mongoose')
const Schema = mongoose.Schema
const { ObjectId } = Schema.Types

const modelName = 'supplies'

const schema = new Schema(
  {
    provider: { type: ObjectId, ref: 'providers' },
    providerAlias: { type: String },
    product: { type: ObjectId, ref: 'products' },
    productCode: { type: String },
    sku: { type: String },
    code: { type: String },
    name: { type: String },
    unit: { type: String },
    multipler: { type: Number, default: 1 },
    packageQuantity: { type: Number, default: 1 },
    minOrder: { type: Number, default: 1 },
    lastOrderQty: { type: Number, default: 1 },
    lastOrderDate: { type: Date, default: Date.now },
    lastReceiveQty: { type: Number, default: 1 },
    lastReceiveDate: { type: Date, default: Date.now },
    // lastBuy: { type: Date, default: Date.now },
    shippingCost: { type: Number, default: 1 },
    autoShippingCost: { type: Boolean, default: true },
    netAmount: { type: Number },
    taxCode: { type: Number },
    taxRate: { type: Number },
    discountRate: { type: Number },
    isExempt: { type: Boolean, default: false },
    unitCost: { type: Number, default: 1000 },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
)

module.exports = mongoose.model(modelName, schema, modelName)
