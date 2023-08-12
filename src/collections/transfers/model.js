import mongoose from 'mongoose'
const Schema = mongoose.Schema
const { ObjectId } = Schema.Types

const modelName = 'transfers'

const schema = new Schema(
  {
    dte: { type: ObjectId, ref: 'emitteddtes' },
    dteNumber: Number,
    emissionDate: Date,
    amount: Number,
    bankDate: Date,
    bankAmount: Number,
    clientName: String,
    operationNumber: Number,
    verified: { type: Boolean, default: false }
  },
  { timestamps: true }
)

export default mongoose.model(modelName, schema, modelName)
