const mongoose = require('mongoose')
const Schema = mongoose.Schema
const { ObjectId } = Schema.Types

const modelName = 'productsupdates'

const schema = new Schema(
  {
    user: { type: ObjectId, ref: 'users' },
    username: String,
    product: { type: ObjectId, ref: 'products' },
    code: String,
    name: String,
    providers: Array,
    field: String,
    oldValue: String,
    newValue: String
  },
  { timestamps: { updatedAt: false } }
)

module.exports = mongoose.model(modelName, schema, modelName)
