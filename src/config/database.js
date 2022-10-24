const mongoose = require('mongoose')
const chalk = require('chalk')

const { DB_USER, DB_PASS, DB_NAME, DB_HOST_NAME } = process.env

const mongoUrl = `mongodb://${DB_USER}:${DB_PASS}@cluster0-shard-00-00.8iles.mongodb.net:27017,cluster0-shard-00-01.8iles.mongodb.net:27017,cluster0-shard-00-02.8iles.mongodb.net:27017/${DB_NAME}?ssl=true&replicaSet=atlas-6dk590-shard-0&authSource=admin&retryWrites=true&w=majority`

// const mongoUrl = `mongodb+srv://${DB_USER}:${DB_PASS}@cluster0.8iles.mongodb.net/${DB_NAME}?retryWrites=true&w=majority`

module.exports = {
  connect: async () => {
    try {
      await mongoose.connect(mongoUrl)
      console.log(
        `%s [MONGODB] [${DB_HOST_NAME}] [${DB_NAME}]`,
        chalk.blue('CONNECTED')
      )
    } catch (error) {
      console.log(error)
    }
  }
}
