const fs = require('fs')
const routes = require('express').Router()

const collections = fs.readdirSync(`${process.cwd()}\/src\/collections`)

collections.forEach(collection => {
  const collectionRoutes = require(`../collections/${collection}/routes`)
  routes.use(`/${collection}`, collectionRoutes)
})

module.exports = routes
