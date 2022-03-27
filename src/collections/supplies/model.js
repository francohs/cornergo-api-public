const mongoose = require('mongoose')
const Schema = mongoose.Schema
const { ObjectId } = Schema.Types

const modelName = 'supplies'

const QuantityAndDate = new Schema(
  {
    quantity: { type: Number, default: 1 },
    updatedAt: { type: Date, default: Date.now }
  },
  { _id: false }
)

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
    autoPackageQty: { type: Boolean, default: true },
    packageQuantity: { type: Number, default: 1 },
    minOrder: { type: Number, default: 1 },
    lastOrdered: { type: QuantityAndDate, default: () => ({}) },
    lastReceived: { type: QuantityAndDate, default: () => ({}) },
    shippingCost: { type: Number, default: 0 },
    // autoShippingCost: { type: Boolean, default: true },
    cost: { type: Number, default: 1000 }, //separate cost and productCost
    autoCost: { type: Boolean, default: true },
    netAmount: { type: Number },
    taxCode: { type: Number },
    isExempt: { type: Boolean, default: false },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
)

module.exports = mongoose.model(modelName, schema, modelName)
