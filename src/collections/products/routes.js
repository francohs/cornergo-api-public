const Controller = require('./controller')
const routes = require('express').Router()
const AuthMiddleware = require('../../middlewares/authentication')

routes.use(AuthMiddleware)
routes.get('/inventory/general', Controller.getGeneralInventory)
routes.get('/inventory', Controller.getInventory)
routes.get('/:id', Controller.getDoc)
routes.get('/', Controller.getDocs)
routes.post('/query', Controller.getQueryDocs)
routes.post('/find', Controller.findDoc)
routes.post('/', Controller.createDoc)
routes.patch('/:id', Controller.updateDoc)
routes.delete('/:id', Controller.deleteDoc)

module.exports = routes
