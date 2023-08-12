import mongoose from 'mongoose'
const Schema = mongoose.Schema
const { ObjectId } = Schema.Types

const modelName = 'products'

const OrderItem = new Schema(
  {
    providerAlias: String,
    quantity: { type: Number, default: 1 },
    unit: { type: String, default: 'UND' },
    packageQuantity: { type: Number, default: 1 },
    updatedAt: { type: Date, default: Date.now }
  },
  { _id: false }
)

const ItemPack = new Schema(
  {
    product: { type: ObjectId, ref: 'products' },
    quantity: { type: Number, default: 1 }
  },
  { _id: false }
)

const schema = new Schema(
  {
    code: { type: String, required: true, unique: true },
    name: { type: String, uppercase: true, required: true },
    category: { type: String },
    description: { type: String },
    pack: [ItemPack],
    stock: { type: Number, default: 0 },
    autoStock: { type: Boolean, default: true },
    lastStockUpdate: { type: Date },
    lastOrdered: OrderItem,
    lastReceived: OrderItem,
    showcase: { type: Number, default: 3 },
    minimum: { type: Number, default: 3 },
    rotation: { type: Number, default: 15 },
    maximum: { type: Number, default: 0 },
    cost: { type: Number, default: 0 },
    taxCode: { type: Number },
    taxRate: { type: Number },
    exempt: { type: Boolean, default: false },
    marginRate: { type: Number, default: 40 },
    price: { type: Number, default: 1000 },
    autoPrice: { type: Boolean, default: false },
    batPrice: { type: Number, default: 0 },
    providers: { type: Array },
    lastSale: { type: Date, default: new Date() },
    totalSales: { type: Number, default: 0 },
    jumboSlug: { type: String },
    jumboPrice: { type: Number, default: 0 },
    batName: String,
    tobacco: { type: Boolean, default: false },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
)

export default mongoose.model(modelName, schema, modelName)
