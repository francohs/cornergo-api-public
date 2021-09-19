const { genSalt, hash, compare } = require('bcryptjs')

const encryptPassword = async password => {
  try {
    const salt = await genSalt(10)
    return hash(password, salt)
  } catch (e) {
    console.error(e)
  }
}

const comparePassword = async (password1, password2) => {
  try {
    return await compare(password1, password2)
  } catch (e) {
    console.error(e)
  }
}

module.exports = {
  encryptPassword,
  comparePassword
}
