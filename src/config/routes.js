const fs = require('fs')
const express = require('express')

const routes = express.Router()
const collections = fs.readdirSync(`${process.cwd()}\/src\/collections`)

collections.forEach(async collection => {
  const collectionRoutes = (await import(`../collections/${collection}/routes`))
    .default
  routes.use(`/${collection}`, collectionRoutes)
})

module.exports = routes
