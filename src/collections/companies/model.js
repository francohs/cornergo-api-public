import mongoose from 'mongoose'
const Schema = mongoose.Schema

const modelName = 'companies'

const IP = new Schema(
  {
    ip: String
  },
  { timestamps: { updatedAt: false } }
)

const schema = new Schema(
  {
    rut: String,
    name: String,
    alias: String,
    activity: String,
    address: String,
    commune: String,
    resolutionDate: String,
    resolutionNumber: String,
    whitelist: [IP]
  },
  { timestamps: true }
)

export default mongoose.model(modelName, schema, modelName)
