import moment from 'moment'
import NodeRSA from 'node-rsa'
import CAFS from './model.js'
import { mapBaseService } from '../../base/service.js'

async function getTED(firstItem, totalAmount) {
  const caf = await CAFS.findOne().sort({ emissionDate: -1 })

  const now = moment()
  const FE = now.format('YYYY-MM-DD')
  const TSTED = now.format('YYYY-MM-DDTHH:mm:ss')

  const DD = `<DD><RE>76260131-1</RE><TD>39</TD><F>${caf.currentNumber}</F><FE>${FE}</FE><RR>66666666-6</RR><RSR>66666666-6</RSR><MNT>${totalAmount}</MNT><IT1>${firstItem}</IT1>${caf.caf}<TSTED>${TSTED}</TSTED></DD>`

  const rsaSign = new NodeRSA()
  rsaSign.importKey(caf.privateKey, 'pkcs1-private')
  rsaSign.setOptions({ signingScheme: 'sha1' })

  const FRMT = rsaSign.sign(DD, 'base64', 'base64')

  const TED = `<TED version="1.0">${DD}<FRMT algoritmo="SHA1withRSA">${FRMT}</FRMT></TED>`

  return { currentNumber: caf.currentNumber, TED }
}

async function currentNumber() {
  try {
    const caf = await CAFS.findOne().sort({ emissionDate: -1 })
    return caf.currentNumber
  } catch (error) {
    throw error
  }
}

async function incrementNumber() {
  try {
    const caf = await CAFS.findOne().sort({ emissionDate: -1 })
    caf.currentNumber += 1
    caf.remainingNumbers -= 1
    await caf.save()
  } catch (error) {
    throw error
  }
}

export default {
  ...mapBaseService(CAFS),
  getTED,
  currentNumber,
  incrementNumber
}
