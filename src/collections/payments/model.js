import mongoose from 'mongoose'
const Schema = mongoose.Schema
const { ObjectId } = Schema.Types

const modelName = 'payments'

const schema = new Schema(
  {
    client: { type: ObjectId, ref: 'Clients' },
    payType: String,
    amount: Number
  },
  { timestamps: { createdAt: true, updatedAt: false } }
)

export default mongoose.model(modelName, schema, modelName)
