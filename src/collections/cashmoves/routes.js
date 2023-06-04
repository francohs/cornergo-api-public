import express from 'express'
import Controller from './controller.js'
import AuthMiddleware from '../../middlewares/authentication.js'

const routes = express.Router()

routes.use(AuthMiddleware)
routes.get('/last', Controller.getLast)
routes.get('/:id', Controller.getDoc)
routes.get('/', Controller.getDocs)
routes.post('/query', Controller.getQueryDocs)
routes.post('/find', Controller.findDoc)
routes.post('/', Controller.createDoc)
routes.patch('/:id/add', Controller.addItem)
routes.patch('/:id/remove', Controller.removeItem)
routes.patch('/:id', Controller.updateDoc)
routes.put('/:id', Controller.replaceDoc)
routes.delete('/:id', Controller.deleteDoc)

export default routes
