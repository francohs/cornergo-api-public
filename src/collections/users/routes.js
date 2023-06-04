import express from 'express'
import Controller from './controller.js'
import AuthMiddleware from '../../middlewares/authentication.js'
import AdminMiddleware from '../../middlewares/administration.js'

const routes = express.Router()

routes.use(AuthMiddleware)
routes.get('/:id', Controller.getDoc)
routes.get('/', Controller.getDocs)
routes.use(AdminMiddleware)
routes.post('/query', Controller.getQueryDocs)
routes.post('/', Controller.createDoc)
routes.patch('/:id/password', Controller.updatePassword)
routes.patch('/:id', Controller.updateDoc)
routes.delete('/:id', Controller.deleteDoc)

export default routes
