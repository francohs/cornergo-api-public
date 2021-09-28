const moment = require('moment')

const mapBaseService = collection => {
  return {
    getQueryDocs: async (query, select, sort, pagination) => {
      try {
        const $query = {}

        if (query) {
          const { equal, date, contains } = query

          if (equal) {
            Object.keys(equal).forEach(key => {
              if (equal[key]) $query[key] = equal[key]
            })
          }

          if (date.value) {
            const startDate = moment.utc(date.value).startOf('day').toDate()
            const endDate = moment.utc(date.value).endOf('day').toDate()
            $query[date.field] = { $gte: startDate, $lt: endDate }
          }

          if (contains) {
            const value = new RegExp(`${contains.value}`)

            const $or = []
            contains.fields.forEach(field => {
              $or.push({ [field]: { $regex: value, $options: 'i' } })
            })
            $query['$or'] = $or
          }
        }

        const count = await collection.countDocuments($query)

        let modelQuery = collection.find($query)
        console.log('$query: ', $query)
        console.log('$or: ', $query.$or)

        if (select) {
          modelQuery = modelQuery.select(select.join(' '))
          console.log({ select })
        }

        if (sort) {
          modelQuery = modelQuery.sort(sort)
          console.log({ sort })
        }

        if (pagination) {
          const skip = (pagination.page - 1) * pagination.rowsPerPage
          modelQuery = modelQuery.skip(skip).limit(pagination.rowsPerPage)
          console.log({ pagination, skip })
        }

        const docs = await modelQuery

        console.log({ docs: `${docs.length} / ${count}` })
        return { docs, count }
      } catch (error) {
        throw error
      }
    },

    getDocs: async () => {
      try {
        return await collection.find({})
      } catch (error) {
        throw error
      }
    },

    getDoc: async id => {
      try {
        return await collection.findById(id)
      } catch (error) {
        throw error
      }
    },

    getDocByField: async equal => {
      try {
        return await collection.findOne(equal)
      } catch (error) {
        throw error
      }
    },

    createDoc: async doc => {
      try {
        const newDoc = new collection(doc)

        return await newDoc.save()
      } catch (error) {
        throw error
      }
    },

    updateDoc: async (id, doc) => {
      try {
        return await collection.findByIdAndUpdate(id, doc, { new: true })
      } catch (error) {
        throw error
      }
    },

    deleteDoc: async id => {
      try {
        await collection.findByIdAndDelete(id)
      } catch (error) {
        throw error
      }
    }
  }
}

module.exports = {
  mapBaseService
}
