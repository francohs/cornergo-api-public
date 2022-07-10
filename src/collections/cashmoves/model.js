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

const schema = new Schema(
  {
    user: { type: ObjectId, ref: 'users' },
    openAmount: Number,
    closeAmount: Number,
    cash: { type: Number, default: 0 },
    debit: { type: Number, default: 0 },
    credit: { type: Number, default: 0 },
    tranfer: { type: Number, default: 0 },
    clientCredit: { type: Number, default: 0 },
    change: { type: Number, default: 0 },
    dtesQuantity: { type: Number, default: 0 },
    totalDebitCredit: { type: Number, default: 0 },
    totalInputs: { type: Number, default: 0 },
    totalOutputs: { type: Number, default: 0 },
    totalSales: { type: Number, default: 0 },
    moves: [Move]
  },
  { timestamps: true }
)

module.exports = mongoose.model(modelName, schema, modelName)
