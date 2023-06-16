import mongoose from 'mongoose'
const Schema = mongoose.Schema

const modelName = 'productsremoves'

const schema = new Schema(
  {
    code: String,
    name: String,
    price: Number,
    quantity: Number,
    subtotal: Number,
    username: String
  },
  { timestamps: { createdAt: true, updatedAt: false } }
)

export default mongoose.model(modelName, schema, modelName)
