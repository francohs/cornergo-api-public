const mongoose = require('mongoose')
const Schema = mongoose.Schema

const modelName = 'companies'

const schema = new Schema(
  {
    bsaleOffset: Number
  },
  { timestamps: true }
)

module.exports = mongoose.model(modelName, schema, modelName)
