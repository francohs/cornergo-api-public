import mongoose from 'mongoose'
const Schema = mongoose.Schema

const modelName = 'cafs'

const schema = new Schema(
  {
    caf: String,
    privateKey: String,
    publicKey: String,
    emissionDate: Date,
    expirationDate: Date,
    startRange: Number,
    endRange: Number,
    currentNumber: Number,
    remainingNumbers: Number
  },
  { timestamps: true }
)

export default mongoose.model(modelName, schema, modelName)
