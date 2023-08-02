import mongoose from 'mongoose'
const Schema = mongoose.Schema
const { ObjectId } = Schema.Types

const modelName = 'vouchers'

const schema = new Schema(
  {
    ticket: Number,
    authorizationCode: String,
    dteNumber: Number,
    amount: Number,
    sharesNumber: Number,
    sharesAmount: Number,
    last4Digits: String,
    operationNumber: Number,
    cardType: String,
    cardBrand: String,
    responseCode: Number,
    responseMessage: String,
    successful: Boolean,
    dte: { type: ObjectId, ref: 'emitteddtes' },
    functionCode: Number,
    commerceCode: Number,
    terminalId: String,
    accountingDate: String,
    accountNumber: String,
    realDate: Number,
    realTime: Number,
    employeeId: Number,
    tip: Number
  },
  { timestamps: { updatedAt: false } }
)

export default mongoose.model(modelName, schema, modelName)
