import express from 'express'
import http from 'http'
import chalk from 'chalk'
import cors from 'cors'
import morgan from 'morgan'
import helmet from 'helmet'

import routes from './config/autoroutes.js'
import database from './config/database.js'
import prettyErrors from './config/prettyerrors.js'
import sentry from './config/sentry.js'
import errorsMiddleware from './middlewares/error.js'
import dotenv from 'dotenv'

dotenv.config()
const PORT = process.env.PORT || 3015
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
  ? 'https://cornergo-admin.vercel.app'
  : 'http://localhost:9000'

const server = http.createServer(app)
import { Server } from 'socket.io'

const io = new Server(server, {
  cors: {
    origin: ORIGIN_HOST
  }
})
app.io = io

let tabs = 0
io.on('connection', socket => {
  tabs++
  // console.log(`%s [${tabs}]`, chalk.magenta('TABS'))

  socket.on('disconnect', () => {
    tabs--
    // console.log(`%s [${tabs}]`, chalk.magenta('TABS'))
  })
})

server.listen(PORT, () =>
  console.log(`%s [EXPRESS] [localhost:${PORT}]`, chalk.blue('CONNECTED'))
)

sentry(app)
