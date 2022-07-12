const Controller = require('./controller')
const routes = require('express').Router()
const AuthMiddleware = require('../../middlewares/authentication')
const AdminMiddleware = require('../../middlewares/administration')

routes.use(AuthMiddleware)
routes.get('/:id', Controller.getDoc)
routes.get('/', Controller.getDocs)
routes.use(AdminMiddleware)
routes.post('/query', Controller.getQueryDocs)
routes.post('/', Controller.createDoc)
routes.patch('/:id/password', Controller.updatePassword)
routes.patch('/:id', Controller.updateDoc)
routes.delete('/:id', Controller.deleteDoc)

module.exports = routes
