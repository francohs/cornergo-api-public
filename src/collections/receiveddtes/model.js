const mongoose = require('mongoose')
const Schema = mongoose.Schema

const modelName = 'receiveddtes'

const schema = new Schema(
  {
    number: String,
    dteType: String,
    dteTypeName: String,

    emissionDate: Date,
    receptionDate: Date,
    expirationDate: Date,

    provider: ProviderResume,

    details: [Detail],

    taxes: [Tax],
    netAmount: Number,
    exemptAmount: Number,
    ivaAmount: Number,
    totalAmount: Number,
    paymentMethod: String,

    bsale: Bsale
  },
  { timestamps: true }
)

const ProviderResume = new Schema({
  _id: String,
  alias: String,
  name: String,
  rut: String
})

const Detail = new Schema({
  supply: { type: ObjectId, ref: 'supplies' },
  line: Number,
  sku: String,
  code: String,
  name: String,
  description: String,
  quantity: Number,
  unit: String,
  discountRate: Number,
  discountAmount: Number,
  discountUnitAmount: Number,
  netAmount: Number,
  taxCode: Number,
  taxRate: Number,
  taxAmount: Number,
  subtotal: Number
})

const Tax = new Schema(
  {
    code: String,
    rate: Number,
    amount: Number
  },
  { _id: false }
)

const Bsale = new Schema({
  id: String,
  month: Number,
  year: Number,
  idUrl: String,
  pdfUrl: String,
  xmlUrl: String
})

module.exports = mongoose.model(modelName, schema, modelName)
