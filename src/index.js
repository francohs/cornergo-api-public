const express = require('express')
const http = require('http')
const chalk = require('chalk')
const cors = require('cors')
const morgan = require('morgan')
const helmet = require('helmet')
const { log } = require('console')

const env = require('./config/env')
env.config()

const routes = require('./config/autoroutes')
const database = require('./config/database')
const prettyErrors = require('./config/prettyerrors')
const errorsMiddleware = require('./middlewares/error')

// const { SERVER_HOST } = process.env
const PORT = process.env.PORT || 3015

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

const ORIGIN_HOST = process.env.PORT
  ? 'https://cornergo-api.herokuapp.com'
  : 'http://localhost:9000'

const server = http.createServer(app)
const { Server } = require('socket.io')

const io = new Server(server, {
  cors: {
    origin: ORIGIN_HOST
  }
})
app.io = io

let tabs = 0
io.on('connection', socket => {
  tabs++
  log(`%s [${tabs}]`, chalk.magenta('TABS'))

  socket.on('disconnect', () => {
    tabs--
    log(`%s [${tabs}]`, chalk.magenta('TABS'))
  })
})

// ReceivedDtesService.syncHaulmerDtes(io)
// setInterval(() => ReceivedDtesService.syncHaulmerDtes(io), 60 * 60 * 1000)

server.listen(PORT, () =>
  log(`%s [EXPRESS] [localhost:${PORT}]`, chalk.blue('CONNECTED'))
)
