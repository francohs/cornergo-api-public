const mongoose = require('mongoose')
const Schema = mongoose.Schema

const modelName = 'products'

const schema = new Schema(
  {
    code: { type: String, required: true },
    name: { type: String, uppercase: true, required: true },
    category: { type: String },
    stock: { type: Number, default: 0 },
    showcase: { type: Number, default: 4 },
    minimum: { type: Number, default: 4 },
    cost: { type: Number, default: 0 },
    marginRate: { type: Number, default: 40 },
    price: { type: Number, default: 1000 },
    provider: { type: String },
    lastBuy: { type: Date },
    lastSell: { type: Date },
    totalSells: { type: Number },
    active: { type: Boolean, default: true },

    autoMin: { type: Boolean, default: true },
    autoStock: { type: Boolean, default: true },
    // autoCost: { type: Boolean, default: true },
    autoPrice: { type: Boolean, default: false },
    margin: { type: Number },
    jumboSlug: { type: String },
    jumboPrice: { type: Number, default: 0 },
    description: { type: String },
    lastStockUpdate: { type: Date },
    lastReceive: { type: Date },
    taxCode: { type: Number },
    taxRate: { type: Number },
    isExempt: { type: Boolean, default: false }
  },
  { timestamps: true }
)

module.exports = mongoose.model(modelName, schema, modelName)
