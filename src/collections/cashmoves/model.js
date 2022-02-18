const mongoose = require('mongoose')
const Schema = mongoose.Schema
const { ObjectId } = Schema.Types

const modelName = 'cashmoves'

const schema = new Schema(
  {
    user: { type: ObjectId, ref: 'Users' },
    moveType: String,
    amount: Number,
    description: String
  },
  { timestamps: { createdAt: true } }
)

module.exports = mongoose.model(modelName, schema, modelName)
