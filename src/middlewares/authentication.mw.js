const AuthTool = require('../tools/auth.tool')
const UserService = require('../collections/users/service')

const authMiddleware = async (req, res, next) => {
  try {
    if (!req.headers.authorization) {
      next(new Error('AuthTokenMissingException'))
    }

    const token = req.headers.authorization.split(' ')[1]
    const tokenData = AuthTool.decodeToken(token)

    const user = await UserService.getDoc(tokenData._id)
    if (!user) return next(new Error('NotFoundException'))

    req.user = user
    next()
  } catch (error) {
    next(new Error('AuthTokenIncorrectException'))
  }
}

module.exports = authMiddleware
