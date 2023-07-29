import mongoose from 'mongoose'
const Schema = mongoose.Schema

const modelName = 'transfers'

const schema = new Schema(
  {
    name: String
  },
  { timestamps: true }
)

export default mongoose.model(modelName, schema, modelName)
