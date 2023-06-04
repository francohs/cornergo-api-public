import mongoose from 'mongoose'
const Schema = mongoose.Schema

const modelName = 'items'

const schema = new Schema(
  {
    name: { type: String, required: true }
  },
  { timestamps: true }
)

export default mongoose.model(modelName, schema, modelName)
