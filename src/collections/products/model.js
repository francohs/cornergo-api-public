const mongoose = require('mongoose')
const Schema = mongoose.Schema
const { ObjectId } = Schema.Types

const modelName = 'products'

const QuantityAndDate = new Schema(
  {
    providerAlias: String,
    quantity: { type: Number, default: 1 },
    updatedAt: { type: Date, default: Date.now }
  },
  { _id: false }
)

const ItemPack = new Schema({
  product: { type: ObjectId, ref: 'products' },
  quantity: { type: Number, default: 1 }
})

const schema = new Schema(
  {
    code: { type: String, required: true },
    name: { type: String, uppercase: true, required: true },
    category: { type: String },
    pack: [ItemPack],
    stock: { type: Number, default: 0 },
    autoStock: { type: Boolean, default: true },
    lastStockUpdate: { type: Date },
    lastReceive: { type: QuantityAndDate, default: () => ({}) },
    showcase: { type: Number, default: 4 },
    minimum: { type: Number, default: 4 },
    autoMin: { type: Boolean, default: true },
    cost: { type: Number, default: 0 },
    taxCode: { type: Number },
    taxRate: { type: Number },
    isExempt: { type: Boolean, default: false },
    marginRate: { type: Number, default: 40 },
    price: { type: Number, default: 1000 },
    autoPrice: { type: Boolean, default: false },
    batPrice: { type: Number, default: 0 },
    margin: { type: Number },
    providers: { type: Array },
    lastSell: { type: Date },
    totalSells: { type: Number },
    jumboSlug: { type: String },
    jumboPrice: { type: Number, default: 0 },
    description: { type: String },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
)

module.exports = mongoose.model(modelName, schema, modelName)
