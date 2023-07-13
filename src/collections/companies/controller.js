import service from './service.js'

export default {
  getDoc: async (req, res, next) => {
    try {
      const doc = await service.getDoc()

      res.status(200).send({ doc })
    } catch (error) {
      next(error)
    }
  }
}
