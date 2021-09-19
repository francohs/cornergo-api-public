const Controller = require('./controller')
const AuthMiddleware = require('../../middlewares/authentication.mw')
const routes = require('express').Router()

routes.use(AuthMiddleware)
routes.get('/:id', Controller.getDoc)
routes.get('/', Controller.getDocs)
routes.post('/query', Controller.getQueryDocs)
routes.post('/', Controller.createDoc)
routes.patch('/:id/password', Controller.updatePassword)
routes.patch('/:id', Controller.updateDoc)
routes.delete('/:id', Controller.deleteDoc)

module.exports = routes
