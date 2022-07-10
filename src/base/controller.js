const mapBaseController = service => {
  return {
    getQueryDocs: async (req, res, next) => {
      try {
        const { query, select, sort, pagination, populate } = req.body

        const { docs, count } = await service.getQueryDocs(
          query,
          select,
          sort,
          pagination,
          populate
        )

        res.status(200).send({ docs, count })
      } catch (error) {
        next(error)
      }
    },

    getDocs: async (req, res, next) => {
      try {
        const docs = await service.getDocs()

        res.status(200).send({ docs })
      } catch (error) {
        next(error)
      }
    },

    getDoc: async (req, res, next) => {
      try {
        const id = req.params.id
        const doc = await service.getDoc(id)

        res.status(200).send({ doc })
      } catch (error) {
        next(error)
      }
    },

    findDoc: async (req, res, next) => {
      try {
        const doc = await service.findDoc(req.body)

        res.status(200).send({ doc })
      } catch (error) {
        next(error)
      }
    },

    createDoc: async (req, res, next) => {
      try {
        const doc = req.body.doc

        const newdoc = await service.createDoc(doc)

        res.status(201).send({ doc: newdoc })
      } catch (error) {
        next(error)
      }
    },

    updateDoc: async (req, res, next) => {
      try {
        const store = req.baseUrl.replace('/', '')
        const id = req.params.id
        const mod = req.body.mod

        const docUpdated = await service.updateDoc(req.user, store, id, mod)

        res.status(200).send({ doc: docUpdated })
      } catch (error) {
        next(error)
      }
    },

    replaceDoc: async (req, res, next) => {
      try {
        const id = req.params.id
        const doc = req.body.doc

        const docReplaced = await service.replaceDoc(id, doc)

        res.status(200).send({ doc: docReplaced })
      } catch (error) {
        next(error)
      }
    },

    addItem: async (req, res, next) => {
      try {
        const id = req.params.id
        const { itemsName, item } = req.body

        const updatedDoc = await service.addItem(id, itemsName, item)

        res.status(200).send({ doc: updatedDoc })
      } catch (error) {
        next(error)
      }
    },

    removeItem: async (req, res, next) => {
      try {
        const id = req.params.id
        const { itemsName, itemId } = req.body

        const updatedDoc = await service.removeItem(id, itemsName, itemId)

        res.status(200).send({ doc: updatedDoc })
      } catch (error) {
        next(error)
      }
    },

    deleteDoc: async (req, res, next) => {
      try {
        const { id } = req.params

        await service.deleteDoc(id)

        res.status(200).send()
      } catch (error) {
        next(error)
      }
    }
  }
}

module.exports = {
  mapBaseController
}
