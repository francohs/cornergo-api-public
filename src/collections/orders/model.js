const mongoose = require('mongoose')
const Schema = mongoose.Schema
const { ObjectId } = Schema.Types

const modelName = 'orders'

const Item = new Schema(
  {
    supply: { type: ObjectId, ref: 'supplies' },
    quantity: Number
  },
  { _id: false }
)

const schema = new Schema(
  {
    provider: { type: ObjectId, ref: 'supplies' },
    providerAlias: String,
    items: Item
  },
  { timestamps: true }
)

module.exports = mongoose.model(modelName, schema, modelName)
