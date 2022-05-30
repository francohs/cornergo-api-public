const mongoose = require('mongoose')
const Schema = mongoose.Schema

const modelName = 'clients'

const schema = new Schema(
  {
    name: { type: String, unique: true },
    rut: { type: String, unique: true },
    email: String,
    phone: String,
    address: String,
    balance: { type: Number, default: 0 },
    isCredit: { type: Boolean, default: true },
    maxCreedit: { type: Number, default: 100000 },
    dteType: { type: String, default: 'Boleta' },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
)

module.exports = mongoose.model(modelName, schema, modelName)
