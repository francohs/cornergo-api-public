const moment = require('moment')
const UpdatesModel = require('../collections/updates/model')

const mapBaseService = Model => {
  return {
    getQueryDocs: async (query, select, sort, pagination, populate) => {
      try {
        const $query = {}

        if (query) {
          const { equal, date, contains } = query

          if (equal) {
            Object.keys(equal).forEach(key => {
              if (equal[key]) $query[key] = equal[key]
            })
          }

          if (date && date.value) {
            $query[date.field] = {
              $gte: date.value + 'T03:00:00.000Z',
              $lte:
                moment(date.value).add(1, 'day').format('YYYY-MM-DD') +
                'T02:59:59.999Z'
            }
          }

          if (contains && contains.value) {
            const value = new RegExp(`${contains.value}`)

            const $or = []
            contains.fields.forEach(field => {
              $or.push({
                $expr: {
                  $regexMatch: {
                    input: { $toString: '$' + field },
                    regex: value,
                    options: 'i'
                  }
                }
              })
            })
            $query['$or'] = $or
          }
        }

        const count = await Model.countDocuments($query)

        let modelQuery = Model.find($query)
        console.log('$query: ', $query)
        if ($query.$or) {
          $query.$or.forEach($or => console.log($or.$expr.$regexMatch))
        }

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

        if (populate) {
          modelQuery = modelQuery.populate(populate.join(' '))
          if (populate.length) console.log({ populate })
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
        return await Model.find({})
      } catch (error) {
        throw error
      }
    },

    findDocsByDate: async (field, date) => {
      try {
        return await Model.find({
          [field]: {
            $gte: date + 'T03:00:00.000Z',
            $lt: date + 'T02:59:59.999Z'
          }
        })
      } catch (error) {
        throw error
      }
    },

    getDoc: async id => {
      try {
        return await Model.findById(id)
      } catch (error) {
        throw error
      }
    },

    findDoc: async equal => {
      try {
        return await Model.findOne(equal)
      } catch (error) {
        throw error
      }
    },

    findDocs: async query => {
      try {
        return await Model.find(query)
      } catch (error) {
        throw error
      }
    },

    createDoc: async doc => {
      try {
        const newDoc = new Model(doc)

        return await newDoc.save()
      } catch (error) {
        throw error
      }
    },

    updateDoc: async (user, store, id, mod) => {
      try {
        const field = Object.keys(mod)[0]
        const doc = await Model.findByIdAndUpdate(id, mod).lean()
        await UpdatesModel.create({
          user: user._id,
          username: user.username,
          store,
          id,
          field,
          oldValue: doc[field] ? doc[field].toString() : '',
          newValue: mod[field] ? mod[field].toString() : ''
        })
        doc[field] = mod[field]
        return doc
      } catch (error) {
        throw error
      }
    },

    replaceDoc: async (id, doc) => {
      try {
        return await Model.findByIdAndUpdate(id, doc, { new: true })
      } catch (error) {
        throw error
      }
    },

    addItem: async (docId, itemsName, item) => {
      try {
        return await Model.findByIdAndUpdate(
          docId,
          {
            $push: { [itemsName]: item }
          },
          { new: true }
        )
      } catch (error) {
        throw error
      }
    },

    removeItem: async (docId, itemsName, itemId) => {
      try {
        return await Model.findByIdAndUpdate(
          docId,
          {
            $pull: { [itemsName]: { _id: itemId } }
          },
          { new: true }
        )
      } catch (error) {
        throw error
      }
    },

    deleteDoc: async id => {
      try {
        await Model.findByIdAndDelete(id)
      } catch (error) {
        throw error
      }
    }
  }
}

module.exports = {
  mapBaseService
}
