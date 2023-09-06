import express from 'express'
import Controller from './controller.js'
import AuthMiddleware from '../../middlewares/authentication.js'
import UploadMiddleware from '../../middlewares/upload.js'

const routes = express.Router()

routes.use(AuthMiddleware)
routes.get('/:id', Controller.getDoc)
routes.post('/', Controller.getDocs)
routes.post('/upload', UploadMiddleware, Controller.uploadFile)
routes.post('/query', Controller.getQueryDocs)
routes.post('/find', Controller.findDoc)
routes.post('/', Controller.createDoc)
routes.patch('/:id', Controller.updateDoc)
routes.put('/:id', Controller.replaceDoc)
routes.delete('/:id', Controller.deleteDoc)

export default routes
