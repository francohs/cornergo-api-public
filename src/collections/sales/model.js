const mongoose = require('mongoose')
const Schema = mongoose.Schema
const { ObjectId } = Schema.Types

const modelName = 'sales'

const schema = new Schema(
  {
    product: ObjectId,
    code: String,
    name: String,
    quantity: Number,
    cost: Number,
    price: Number,
    total: Number,
    margin: Number
  },
  { timestamps: { createdAt: true, updatedAt: false } }
)

module.exports = mongoose.model(modelName, schema, modelName)
