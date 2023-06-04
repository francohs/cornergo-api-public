import AuthTool from '../../tools/auth.js'
import BcryptTool from '../../tools/bcrypt.js'
import UserService from '../users/service.js'

const login = async (req, res, next) => {
  try {
    const { username, password } = req.body

    const user = await UserService.getUserWithPassword(username)
    if (!user) return next(new Error('NotFound'))

    const isPasswordMatch = await BcryptTool.comparePassword(
      password,
      user.password
    )
    if (!isPasswordMatch) return next(new Error('IncorrectPassword'))
    if (!user.active) return next(new Error('Unauthorized'))

    const token = AuthTool.createToken(user)
    user.password = undefined

    res.status(200).send({
      user,
      token
    })
  } catch (error) {
    next(error)
  }
}

const logout = (req, res) => {
  res.setHeader('Set-Cookie', [AuthTool.clearCookie()])
  res.status(200).send()
}

export default {
  login,
  logout
}
