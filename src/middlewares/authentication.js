import AuthTool from '../tools/auth.js'
import UserService from '../collections/users/service.js'

const authMiddleware = async (req, res, next) => {
  try {
    if (!req.headers.authorization) {
      next(new Error('AuthTokenMissing'))
    }

    const token = req.headers.authorization.split(' ')[1]
    const tokenData = AuthTool.decodeToken(token)

    const user = await UserService.getDoc(tokenData._id)
    if (!user) return next(new Error('NotFound'))

    req.user = user
    next()
  } catch (error) {
    next(new Error('AuthTokenIncorrect'))
  }
}

export default authMiddleware
