import fs from 'fs'
import express from 'express'

const routes = express.Router()

let collectionRoutes
const collections = fs.readdirSync(`${process.cwd()}\/src\/collections`)

for (let collection of collections) {
  try {
    collectionRoutes = await import(`../collections/${collection}/routes.js`)
    routes.use(`/${collection}`, collectionRoutes.default)
  } catch (error) {
    throw error
  }
}

export default routes
