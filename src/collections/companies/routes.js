const Controller = require('./controller')
const routes = require('express').Router()
const AuthMiddleware = require('../../middlewares/authentication')

routes.use(AuthMiddleware)
routes.get('/:id', Controller.getDoc)

module.exports = routes
