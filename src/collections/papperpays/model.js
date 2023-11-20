import mongoose from 'mongoose'
const Schema = mongoose.Schema

const modelName = 'papperpays'

const schema = new Schema(
  {
    number: Number,
    emissionDate: Date,
    bankDate: Date,
    providerName: String,
    providerRut: String,
    dtesNumbers: [Number],
    amount: Number,
    bankAmount: Number,
    verified: { type: Boolean, default: false },
    bankVerified: { type: Boolean, default: false }
  },
  { timestamps: true }
)

export default mongoose.model(modelName, schema, modelName)
