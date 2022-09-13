const mongoose = require('mongoose')
const Schema = mongoose.Schema
const { ObjectId } = Schema.Types

const modelName = 'orders'

const Product = new Schema(
  {
    _id: { type: ObjectId, ref: 'products' },
    name: String,
    code: String
  },
  { _id: false }
)
const Supply = new Schema(
  {
    _id: { type: ObjectId, ref: 'supplies' },
    name: String,
    sku: String,
    unit: String,
    packageQuantity: Number,
    cost: Number
  },
  { _id: false }
)

const Item = new Schema(
  {
    product: Product,
    supply: Supply,
    quantity: Number
  },
  { _id: false }
)

const schema = new Schema(
  {
    provider: { type: ObjectId, ref: 'providers' },
    providerAlias: String,
    items: [Item],
    total: Number
  },
  { timestamps: true }
)

module.exports = mongoose.model(modelName, schema, modelName)
