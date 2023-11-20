import momentTool from '../../tools/moment.js'
import PapperPays from './model.js'
import ReceivedDtes from '../receiveddtes/model.js'
import Providers from '../providers/model.js'
import { mapBaseService } from '../../base/service.js'

async function getDocs(date) {
  try {
    const providersWithPaperPay = (
      await Providers.aggregate([
        {
          $match: {
            payMethod: 'Cheque',
            active: true
          }
        },
        {
          $group: { _id: null, uniqueValues: { $addToSet: '$rut' } }
        }
      ])
    )[0].uniqueValues

    const dtes = await ReceivedDtes.aggregate([
      {
        $match: {
          emissionDate: momentTool.getMongoDateQuery(date),
          providerRut: { $in: providersWithPaperPay },
          dteType: 33
        }
      },
      {
        $group: {
          _id: {
            emissionDate: '$emissionDate',
            providerName: '$providerName',
            providerRut: '$providerRut'
          },
          dtesNumbers: { $push: '$number' },
          amount: { $sum: '$totalAmount' }
        }
      },
      {
        $replaceRoot: {
          newRoot: {
            $mergeObjects: [
              '$_id',
              {
                dtesNumbers: '$dtesNumbers',
                amount: '$amount',
                verified: false
              }
            ]
          }
        }
      },
      { $sort: { emissionDate: 1 } }
    ])

    const papperPays = await PapperPays.find({
      emissionDate: momentTool.getMongoDateQuery(date)
    })

    const newPapperPays = []
    for (let dte of dtes) {
      const exists = papperPays.find(p => p.providerName == dte.providerName)
      if (!exists) {
        dte.dtesNumbers = dte.dtesNumbers.sort()
        newPapperPays.push(dte)
      }
    }

    await PapperPays.insertMany(newPapperPays)

    if (newPapperPays.length) {
      return await PapperPays.find({
        emissionDate: momentTool.getMongoDateQuery(date)
      })
    } else {
      return papperPays
    }
  } catch (error) {
    throw error
  }
}

async function getDocsByMonth(month, year) {
  console.log({ year, month })
}

export default {
  ...mapBaseService(PapperPays),
  getDocs,
  getDocsByMonth
}
