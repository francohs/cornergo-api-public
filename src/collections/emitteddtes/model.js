import mongoose from 'mongoose'
const Schema = mongoose.Schema
const { ObjectId } = Schema.Types

const modelName = 'emitteddtes'

const Item = new Schema({
  product: { type: ObjectId, ref: 'products' },
  line: Number,
  code: String,
  name: String,
  quantity: Number,
  cost: Number,
  price: Number,
  batPrice: Number,
  subtotal: Number,
  exempt: Boolean
})

const Pay = new Schema({
  payType: String,
  amount: Number,
  voucher: { type: ObjectId, ref: 'vouchers' },
  voucherNumber: Number
})

const schema = new Schema(
  {
    number: Number,
    dteType: Number,
    dteTypeName: String,
    emissionDate: Date,
    sellerName: String,
    client: { type: ObjectId, ref: 'clients' },

    items: [Item],

    netAmount: Number,
    taxAmount: Number,
    exemptAmount: Number,
    totalAmount: Number,
    totalMargin: Number,

    pays: [Pay],
    totalPay: Number,
    changeAmount: Number,

    ted: String,

    token: String,

    refNumber: Number,
    refDte: { type: ObjectId, ref: 'emitteddtes' }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
)

export default mongoose.model(modelName, schema, modelName)
