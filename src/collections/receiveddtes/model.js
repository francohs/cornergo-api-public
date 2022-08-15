const mongoose = require('mongoose')
const Schema = mongoose.Schema
const { ObjectId } = Schema.Types

const modelName = 'receiveddtes'

const Item = new Schema(
  {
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
    netAmount: Number,
    taxCode: Number,
    taxRate: Number,
    taxAmount: Number,
    exempt: Boolean,
    subtotal: Number
  },
  { _id: false }
)

const Tax = new Schema(
  {
    code: Number,
    rate: Number,
    amount: Number
  },
  { _id: false }
)

const schema = new Schema(
  {
    number: { type: Number, unique: true },
    dteType: Number,
    dteTypeName: String,

    emissionDate: Date,
    expirationDate: Date,
    receptionDate: Date,

    provider: { type: ObjectId, ref: 'providers' },
    providerAlias: { type: String, uppercase: true },
    providerName: { type: String, uppercase: true },
    providerRut: String,

    items: [Item],

    taxes: [Tax],
    netAmount: Number,
    exemptAmount: Number,
    ivaAmount: Number,
    totalAmount: Number,
    paymentMethod: String,

    hasXML: { typer: Boolean, default: false },

    bsaleId: Number,
    pdfUrl: String,
    xmlUrl: String
  },
  { timestamps: true }
)

module.exports = mongoose.model(modelName, schema, modelName)
