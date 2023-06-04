import { Router } from 'express'
import Controller from './controller.js'

const routes = Router()

routes.post('/login', Controller.login)
routes.get('/logout', Controller.logout)

export default routes
