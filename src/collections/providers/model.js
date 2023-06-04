import mongoose from 'mongoose'
const Schema = mongoose.Schema

const modelName = 'providers'

const schema = new Schema(
  {
    rut: { type: String, required: true },
    name: { type: String, required: true, uppercase: true },
    alias: { type: String, required: true, unique: true, uppercase: true },
    payMethod: { type: String, default: 'Efectivo' },
    shippingCosts: { type: Boolean, default: false },
    payTimeLimit: { type: Number, default: 0 },
    orderFrecuency: { type: Number, default: 7 },
    orderDays: { type: Array, default: [] },
    lastOrder: Date,
    checkStock: { type: Number, default: 0 },
    noReceivedDtes: { type: Number, default: 0 },
    shippingDays: { type: Array },
    sellerName: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
)

export default mongoose.model(modelName, schema, modelName)
