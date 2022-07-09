const { sign, verify } = require('jsonwebtoken')

const { SECRET_TOKEN } = process.env
// const expiresIn = 30 * 24 * 60 * 60

const createToken = data => {
  return sign({ _id: data._id }, SECRET_TOKEN, { expiresIn: '15 days' })
}

const decodeToken = token => {
  return verify(token, SECRET_TOKEN)
}

const createCookie = token => {
  return `Authorization=${token}; HttpOnly; Max-Age=${expiresIn}`
}

const clearCookie = () => {
  return `Authorization=; HttpOnly; Max-Age=0`
}

module.exports = {
  createToken,
  decodeToken,
  createCookie,
  clearCookie
}
