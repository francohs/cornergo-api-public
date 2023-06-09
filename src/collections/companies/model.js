import mongoose from 'mongoose'
const Schema = mongoose.Schema

const modelName = 'companies'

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
    currentDte39: Number,
    remainingDte39: Number
  },
  { timestamps: true }
)

export default mongoose.model(modelName, schema, modelName)
