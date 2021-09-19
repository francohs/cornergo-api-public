const mongoose = require('mongoose')
const Schema = mongoose.Schema
const BcryptTool = require('../../tools/bcrypt.tool')

const modelName = 'users'

const schema = new Schema(
  {
    email: { type: String, unique: true, lowercase: true, required: true },
    rut: { type: Number },
    username: { type: String, required: true },
    password: { type: String, required: true, select: false },
    name: { type: String, required: true },
    lastName: { type: String, required: true },
    isAdmin: { type: Boolean, default: true },
    lastSeen: { type: Date, default: Date.now },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
)

schema.pre('save', async function (next) {
  if (this.isModified('password')) {
    this.password = await BcryptTool.encryptPassword(this.password)
  }
  next()
})

module.exports = mongoose.model(modelName, schema, modelName)
