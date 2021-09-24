const mongoose = require('mongoose')
const Schema = mongoose.Schema

const modelName = 'providers'

const schema = new Schema(
  {
    name: { type: String, required: true },
    rut: { type: String, required: true },
    alias: { type: String, required: true },
    payMethod: { type: String, default: 'Efectivo' },
    payTimeLimit: { type: Number, default: 0 },
    orderFrecuency: { type: Number, default: 7 },
    orderDays: { type: Array },
    shippingDays: { type: Array },
    sellerName: { type: String },
    email: { type: String },
    phone: { type: Number },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
)

module.exports = mongoose.model(modelName, schema, modelName)
