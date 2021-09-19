const { Router } = require('express')
const Controller = require('./controller')

const routes = Router()

routes.post('/login', Controller.login)
routes.get('/logout', Controller.logout)

module.exports = routes
