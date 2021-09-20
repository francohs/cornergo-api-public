const mongoose = require('mongoose')
const Schema = mongoose.Schema

const modelName = 'items'

const schema = new Schema(
  {
    name: { type: String, required: true }
  },
  { timestamps: true }
)

module.exports = mongoose.model(modelName, schema, modelName)
