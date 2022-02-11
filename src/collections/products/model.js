const mongoose = require('mongoose')
const Schema = mongoose.Schema

const modelName = 'products'

const QuantityAndDate = new Schema(
  {
    quantity: Number,
    date: Date
  },
  { _id: false }
)

const schema = new Schema(
  {
    code: { type: String, required: true },
    name: { type: String, uppercase: true, required: true },
    category: { type: String },
    stock: { type: Number, default: 0 },
    autoStock: { type: Boolean, default: true },
    lastStockUpdate: { type: Date },
    lastReceive: {
      type: QuantityAndDate,
      default: { quantity: 1, date: Date.now }
    },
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
    margin: { type: Number },
    provider: { type: String },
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
