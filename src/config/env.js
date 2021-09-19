const dotenv = require('dotenv')
const { cleanEnv, str, port } = require('envalid')

module.exports = {
  config: () => {
    dotenv.config()
    cleanEnv(process.env, {
      DB_USER: str(),
      DB_PASS: str(),
      DB_NAME: str(),
      SERVER_PORT: port()
    })
  }
}
