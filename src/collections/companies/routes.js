import express from 'express'
import Controller from './controller.js'
import AuthMiddleware from '../../middlewares/authentication.js'

const routes = express.Router()

routes.use(AuthMiddleware)
routes.get('/:id', Controller.getDoc)

export default routes
