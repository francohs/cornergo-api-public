const Controller = require('./controller')
const routes = require('express').Router()
const AuthMiddleware = require('../../middlewares/authentication')

routes.use(AuthMiddleware)
routes.get('/sync/:id', Controller.syncBsaleDte)
routes.get('/:id', Controller.getDoc)
routes.get('/', Controller.getDocs)
routes.post('/query', Controller.getQueryDocs)
// routes.post('/:id/receive', Controller.receiveDte)
routes.post('/', Controller.createDoc)
routes.patch('/:id', Controller.updateDoc)
routes.put('/:id', Controller.replaceDoc)
routes.delete('/:id', Controller.deleteDoc)

module.exports = routes
