import chalk from 'chalk'

export default function errorsMiddleware(error, req, res, next) {
  const status = error.status || 500

  if (['Error', 'TypeError', 'ReferenceError'].includes(error.name)) {
    console.log(error.stack)
  }

  if (error.name == 'AxiosError') {
    console.log(`[%s] ${error.response.data.error}`, chalk.red('HaulmerError'))
  }

  console.log(`[%s] ${error.message}`, chalk.red(error.name))
  res.status(status).send({ error: error.message })
}
