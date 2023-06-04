import bcrypt from 'bcryptjs'

const encryptPassword = async password => {
  try {
    const salt = await bcrypt.genSalt(10)
    return bcrypt.hash(password, salt)
  } catch (e) {
    console.error(e)
  }
}

const comparePassword = async (password1, password2) => {
  try {
    return await bcrypt.compare(password1, password2)
  } catch (e) {
    console.error(e)
  }
}

export default {
  encryptPassword,
  comparePassword
}
