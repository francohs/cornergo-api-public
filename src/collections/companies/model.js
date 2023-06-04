import mongoose from 'mongoose'
const Schema = mongoose.Schema

const modelName = 'companies'

const schema = new Schema(
  {
    bsaleOffset: Number
  },
  { timestamps: true }
)

export default mongoose.model(modelName, schema, modelName)
