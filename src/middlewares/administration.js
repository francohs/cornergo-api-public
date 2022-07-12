const isAdmin = (req, res, next) => {
  if (req.user.isAdmin) {
    next()
  } else {
    console.log('STATUS 403', 'Unauthorized')
    next(new Error('Unauthorized'))
  }
}

module.exports = isAdmin
