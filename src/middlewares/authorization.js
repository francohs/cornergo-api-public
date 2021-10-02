const hasRole = roles => (req, res, next) => {
  if (['Super', ...roles].includes(req.userToken.role)) {
    next()
  } else {
    console.log('STATUS 403', 'Unauthorized')
    return res.status(403).send({ message: 'Unauthorized' })
  }
}

module.exports = { hasRole }
