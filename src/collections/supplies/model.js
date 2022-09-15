const mongoose = require('mongoose')
const Schema = mongoose.Schema
const { ObjectId } = Schema.Types

const modelName = 'supplies'

const OrderItem = new Schema(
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
    providerRut: { type: String },
    product: { type: ObjectId, ref: 'products' },
    productCode: { type: String },
    sku: { type: String },
    code: { type: String },
    name: { type: String, uppercase: true },
    unit: { type: String, uppercase: true, default: 'UND' },
    multipler: { type: Number, default: 1 },
    autoPackageQty: { type: Boolean, default: true },
    packageQuantity: { type: Number, default: 1 },
    minOrder: { type: Number, default: 1 },
    shippingCost: { type: Number, default: 0 },
    cost: { type: Number, default: 1000 },
    autoCost: { type: Boolean, default: true },
    netAmount: { type: Number },
    taxCode: { type: Number },
    exempt: { type: Boolean, default: false },
    lastOrdered: OrderItem,
    lastReceived: OrderItem,
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
)

module.exports = mongoose.model(modelName, schema, modelName)
