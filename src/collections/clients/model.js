import mongoose from 'mongoose'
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
    maxCredit: { type: Number, default: 100000 },
    dteType: { type: String, default: 'Boleta Electronica' },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
)

export default mongoose.model(modelName, schema, modelName)
