const express = require('express')
const cors = require('cors')
const morgan = require('morgan')
const helmet = require('helmet')

const env = require('./config/env')
env.config()

const routes = require('./config/autoroutes')
const database = require('./config/database')
const prettyErrors = require('./config/prettyerrors')
const server = require('./config/server')
const errorsMiddleware = require('./middlewares/error')

const ReceivedDtesService = require('./collections/receiveddtes/service')

const app = express()

app.use(cors())
app.use(express.json())
app.use(morgan('dev'))
app.use(express.urlencoded({ extended: false }))
app.use(helmet({ contentSecurityPolicy: false }))
app.use('/', routes)
app.use(errorsMiddleware)

database.connect()
prettyErrors.start()

// ReceivedDtesService.syncHaulmerDtes()
// setInterval(ReceivedDtesService.syncHaulmerDtes, 60 * 60 * 1000)

server.listen(app)
// es un test
