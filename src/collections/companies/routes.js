const Controller = require('./controller')
const routes = require('express').Router()

routes.get('/:id', Controller.getDoc)

module.exports = routes
