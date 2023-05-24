const express = require('express')
const http = require('http')
const chalk = require('chalk')
const cors = require('cors')
const morgan = require('morgan')
const helmet = require('helmet')
const Sentry = require('@sentry/node')
const { log } = require('console')

const env = require('./config/env')
env.config()

const routes = require('./config/autoroutes')
const database = require('./config/database')
const prettyErrors = require('./config/prettyerrors')
const errorsMiddleware = require('./middlewares/error')

const PORT = process.env.PORT || 3015

const ReceivedDtesService = require('./collections/receiveddtes/service')

const app = express()

Sentry.init({
  dsn: 'https://96874c5bbfc34d26949c55bca47ce8b4@o4505238933340160.ingest.sentry.io/4505238933340160',
  integrations: [
    new Sentry.Integrations.Http({ tracing: true }),
    new Sentry.Integrations.Express({ app }),
    ...Sentry.autoDiscoverNodePerformanceMonitoringIntegrations()
  ],

  tracesSampleRate: 1.0
})

app.use(Sentry.Handlers.requestHandler())
app.use(Sentry.Handlers.tracingHandler())

app.use(cors())
app.use(express.json())
app.use(morgan('dev'))
app.use(express.urlencoded({ extended: false }))
app.use(helmet({ contentSecurityPolicy: false }))
app.use('/', routes)
app.use(Sentry.Handlers.errorHandler())
app.use(errorsMiddleware)

app.use(function onError(err, req, res, next) {
  res.statusCode = 500
  res.end(res.sentry + '\n')
})

database.connect()
prettyErrors.start()

const ORIGIN_HOST = process.env.PORT
  ? 'https://cornergo-admin.vercel.app'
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

if (!process.env.PORT) {
  // ReceivedDtesService.syncHaulmerDtes(io)
  setInterval(() => ReceivedDtesService.syncHaulmerDtes(io), 60 * 60 * 1000)
}

server.listen(PORT, () =>
  log(`%s [EXPRESS] [localhost:${PORT}]`, chalk.blue('CONNECTED'))
)
