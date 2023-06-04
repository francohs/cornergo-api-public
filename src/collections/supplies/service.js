import Supplies from './model.js'
import ProductsService from '../products/service.js'
import UpdatesService from '../updates/service.js'
import { mapBaseService } from '../../base/service.js'

async function getSuppliesByProductsIds(productsIds) {
  return await Supplies.find({
    product: { $in: productsIds }
  }).lean()
}

export default {
  ...mapBaseService(Supplies),
  getSuppliesByProductsIds,
  updateDoc: async (user, store, id, mod) => {
    try {
      const field = Object.keys(mod)[0]
      const doc = await Supplies.findByIdAndUpdate(id, mod).lean()
      await UpdatesService.createDoc(user, store, id, field, doc, mod)
      doc[field] = mod[field]

      if (field == 'cost') {
        await ProductsService.updateDoc(user, 'products', doc.product, mod)
      }
      return doc
    } catch (error) {
      throw error
    }
  }
}
