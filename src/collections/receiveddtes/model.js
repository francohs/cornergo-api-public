const mongoose = require('mongoose')
const Schema = mongoose.Schema
const { ObjectId } = Schema.Types

const modelName = 'receiveddtes'

const ProviderResume = new Schema({
  _id: String,
  alias: String,
  name: String,
  rut: String
})

const Item = new Schema({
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
  id: Number,
  month: Number,
  year: Number,
  idUrl: String,
  pdfUrl: String,
  xmlUrl: String
})

const schema = new Schema(
  {
    number: Number,
    dteType: Number,
    dteTypeName: String,

    emissionDate: Date,
    expirationDate: Date,
    receptionDate: Date,

    provider: ProviderResume,

    items: [Item],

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

module.exports = mongoose.model(modelName, schema, modelName)
