import CAFS from './model.js'
import { mapBaseService } from '../../base/service.js'

async function getTED(firstItem, totalAmount) {
  const caf = await CAFS.findOne()

  const now = moment().subtract(3, 'hours')
  const FE = now.format('YYYY-MM-DD')
  const TSTED = now.format('YYYY-MM-DDThh:mm:ss')

  const DD = `<DD><RE>76260131-1</RE><TD>39</TD><F>${caf.currentNumber}</F><FE>${FE}</FE><RR>66666666-6</RR><RSR>66666666-6</RSR><MNT>${totalAmount}</MNT><IT1>${firstItem}</IT1>${caf.caf}<TSTED>${TSTED}</TSTED></DD>`

  const rsaSign = new NodeRSA()
  rsaSign.importKey(caf.privateKey, 'pkcs1-private')
  rsaSign.setOptions({ signingScheme: 'sha1' })

  const FRMT = rsaSign.sign(DD, 'base64', 'base64')

  const TED = `<TED version="1.0">${DD}<FRMT algoritmo="SHA1withRSA">${FRMT}</FRMT></TED>`

  return { currentNumber: caf.currentNumber, TED }
}

async function incrementNumber() {
  try {
    return await Model.findOneAndUpdate(id, {
      $inc: { currenNumber: 1 }
    })
  } catch (error) {
    throw error
  }
}

export default {
  ...mapBaseService(Model),
  getTED,
  incrementNumber
}
