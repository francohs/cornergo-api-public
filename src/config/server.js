const http = require('http')
const chalk = require('chalk')

const { SERVER_HOST } = process.env

const PORT = process.env.PORT || 3015

module.exports = {
  listen: app => {
    const server = http.createServer(app)

    server.listen(PORT, () =>
      console.log(
        `%s [EXPRESS] [${SERVER_HOST}:${PORT}]`,
        chalk.blue('CONNECTED')
      )
    )
  }
}
// test
