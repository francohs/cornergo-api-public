const mongoose = require('mongoose')
const Schema = mongoose.Schema
const { ObjectId } = Schema.Types

const modelName = 'productssales'

const schema = new Schema(
  {
    productId: ObjectId,
    code: String,
    name: String,
    quantity: Number,
    cost: Number,
    price: Number,
    total: Number,
    margin: Number,
    timestamp: Date
  },
  { timestamps: false }
)

module.exports = mongoose.model(modelName, schema, modelName)
