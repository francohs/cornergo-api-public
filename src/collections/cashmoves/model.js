const mongoose = require('mongoose')
const Schema = mongoose.Schema
const { ObjectId } = Schema.Types

const modelName = 'cashmoves'

const Move = new Schema(
  {
    moveType: String,
    amount: Number,
    description: String
  },
  { timestamps: { createdAt: true, updatedAt: false } }
)

const Pay = new Schema({
  count: { type: Number, default: 0 },
  amount: { type: Number, default: 0 }
})

const schema = new Schema(
  {
    user: { type: ObjectId, ref: 'users' },
    openAmount: Number,
    closeAmount: Number,
    cash: Pay,
    debit: Pay,
    credit: Pay,
    transfer: Pay,
    clientCredit: Pay,
    totalInputs: { type: Number, default: 0 },
    totalOutputs: { type: Number, default: 0 },
    totalSales: Pay,
    moves: [Move]
  },
  { timestamps: true }
)

module.exports = mongoose.model(modelName, schema, modelName)
