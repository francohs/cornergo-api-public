const http = require('http')
const chalk = require('chalk')

const { SERVER_HOST, SERVER_PORT } = process.env

module.exports = {
  listen: app => {
    const server = http.createServer(app)

    server.listen(
      SERVER_HOST == 'heroku' ? process.env.PORT : SERVER_PORT,
      () =>
        console.log(
          `%s [EXPRESS] [${SERVER_HOST}:${SERVER_PORT}]`,
          chalk.blue('CONNECTED')
        )
    )
  }
}
