import mongoose from 'mongoose'
const Schema = mongoose.Schema
const { ObjectId } = Schema.Types

const modelName = 'updates'

const schema = new Schema(
  {
    user: { type: ObjectId, ref: 'users' },
    username: String,
    store: String,
    id: String,
    field: String,
    oldValue: String,
    newValue: String
  },
  { timestamps: { updatedAt: false } }
)

export default mongoose.model(modelName, schema, modelName)
