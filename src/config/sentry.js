import Sentry from '@sentry/node'

export default function config(app) {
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

  app.use(Sentry.Handlers.errorHandler())

  app.use(function onError(err, req, res, next) {
    res.statusCode = 500
    res.end(res.sentry + '\n')
  })
}
