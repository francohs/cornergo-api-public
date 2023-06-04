import User from './model.js'
import { mapBaseService } from '../../base/service.js'

const getUserWithPassword = async username => {
  try {
    return await User.findOne({ username }).select('+password').lean()
  } catch (error) {
    throw error
  }
}

const createDoc = async doc => {
  try {
    const newDoc = new User(doc)
    await newDoc.save()

    newDoc.password = undefined
    return newDoc
  } catch (error) {
    throw error
  }
}

const updatePassword = async (id, doc) => {
  try {
    const updatedDoc = await User.findById(id).select('+password')
    updatedDoc.password = doc.password

    await updatedDoc.save()
    return
  } catch (error) {
    throw error
  }
}

const updateLastLogin = async id => {
  try {
    return await User.findByIdAndUpdate(id, {
      lastLogin: new Date()
    })
  } catch (error) {
    throw error
  }
}

export default {
  ...mapBaseService(User),
  getUserWithPassword,
  createDoc,
  updatePassword,
  updateLastLogin
}
