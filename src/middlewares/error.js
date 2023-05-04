const chalk = require('chalk')

const errorsMiddleware = (error, req, res, next) => {
  console.error(`[[${error.name}]]`)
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

module.exports = errorsMiddleware
