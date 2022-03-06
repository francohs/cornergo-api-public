const mongoose = require('mongoose')
const Schema = mongoose.Schema
const { ObjectId } = Schema.Types

const modelName = 'updates'

const schema = new Schema(
  {
    user: { type: ObjectId, ref: 'users' },
    username: String,
    store: String,
    id: String,
    field: String,
    oldValue: String,
    newValue: String
  },
  { timestamps: { updatedAt: false } }
)

module.exports = mongoose.model(modelName, schema, modelName)
