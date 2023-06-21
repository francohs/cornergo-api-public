import Sentry from '@sentry/node'

import dotenv from 'dotenv'
dotenv.config()

export default function config(app) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    integrations: [
      new Sentry.Integrations.Http({ tracing: true }),
      new Sentry.Integrations.Express({ app }),
      ...Sentry.autoDiscoverNodePerformanceMonitoringIntegrations()
    ],

    tracesSampleRate: 1.0
  })

  app.use(Sentry.Handlers.requestHandler())
  app.use(Sentry.Handlers.tracingHandler())

  app.use(Sentry.Handlers.errorHandler())

  app.use(function onError(err, req, res, next) {
    res.statusCode = 500
    res.end(res.sentry + '\n')
  })
}
