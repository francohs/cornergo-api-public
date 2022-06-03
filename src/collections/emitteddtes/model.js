const mongoose = require('mongoose')
const Schema = mongoose.Schema
const { ObjectId } = Schema.Types

const modelName = 'emitteddtes'

const Item = new Schema(
  {
    product: { type: ObjectId, ref: 'products' },
    line: Number,
    code: String,
    name: String,
    quantity: Number,
    price: Number,
    subtotal: Number,
    exempt: Boolean
  },
  { _id: false }
)

const Pay = new Schema(
  {
    payType: String,
    payAmount: Number
  },
  { _id: false }
)

const schema = new Schema(
  {
    number: { type: Number, unique: true },
    dteType: Number,
    dteTypeName: String,
    emissionDate: Date,
    sellerName: String,
    client: { type: ObjectId, ref: 'Clients' },

    items: [Item],

    netAmount: Number,
    taxAmount: Number,
    exemptAmount: Number,
    totalAmount: Number,

    pays: [Pay],
    totalPay: Number,
    changeAmount: Number,

    ted: String,

    bsaleId: { type: Number, unique: true },
    pdfUrl: String,
    xmlUrl: String
  },
  { timestamps: { createdAt: true, updatedAt: false } }
)

module.exports = mongoose.model(modelName, schema, modelName)
