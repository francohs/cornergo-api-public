const AuthTool = require('../../tools/auth.tool')
const BcryptTool = require('../../tools/bcrypt.tool')
const UserService = require('../users/service')

const login = async (req, res, next) => {
  try {
    const { username, password } = req.body

    const user = await UserService.getUserWithPassword(username)
    if (!user) return next(new Error('NotFoundException'))

    const isPasswordMatch = await BcryptTool.comparePassword(
      password,
      user.password
    )
    if (!isPasswordMatch) return next(new Error('IncorrectPasswordException'))

    const token = AuthTool.createToken(user)

    res.status(200).send({
      user: {
        _id: user._id,
        username: user.username
      },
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

module.exports = {
  login,
  logout
}
