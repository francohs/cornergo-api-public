import fs from 'fs'
import moment from 'moment'
import XLSX from 'xlsx'
import Transfers from './model.js'
import EmittedDtes from '../emitteddtes/model.js'
import { mapBaseService } from '../../base/service.js'

function getDateRange(month, year) {
  return {
    $gte: moment(`${year}-${month}-01`).startOf('day').toDate(),
    $lte: moment(`${year}-${month}-01`).endOf('month').endOf('day').toDate()
  }
}

async function getDocs(month, year) {
  const dateRange = getDateRange(month, year)

  try {
    const emittedDtesCount = await EmittedDtes.countDocuments({
      emissionDate: dateRange,
      'pays.payType': 'Transferencia'
    })

    const transfersCount = await Transfers.countDocuments({
      emissionDate: dateRange,
      dteNumber: { $exists: true }
    })

    if (transfersCount < emittedDtesCount) {
      const emittedDtes = await EmittedDtes.find({
        emissionDate: dateRange,
        'pays.payType': 'Transferencia'
      }).skip(transfersCount)

      const newTransfers = []
      for (let dte of emittedDtes) {
        const trasfer = dte.pays.find(p => p.payType == 'Transferencia')
        newTransfers.push({
          dte: dte._id,
          dteNumber: dte.number,
          emissionDate: dte.emissionDate,
          amount: trasfer.amount,
          verified: false
        })
      }

      await Transfers.insertMany(newTransfers)
    }

    return await Transfers.find({
      emissionDate: dateRange
    }).sort({ emissionDate: 1 })
  } catch (error) {
    throw error
  }
}

async function uploadFile(file) {
  try {
    const workbook = XLSX.readFile(file.path)
    const rows = XLSX.utils.sheet_to_json(workbook.Sheets.Sheet1, {
      header: 1
    })
    fs.unlinkSync(file.path)

    const month = rows[3][2].split('/')[1]
    const year = rows[3][2].split('/')[4]
    const dateRange = getDateRange(month, year)

    const start = rows.findIndex(r => r[0] == 'Movimientos') + 3
    const end = rows.findIndex(r => r[0] == 'Resumen de Saldos') - 3

    let bankMoves = []
    for (let row of rows.slice(start, end)) {
      if (row[3].indexOf('Transferencia De') > -1) {
        const date = row[0].split('/')
        bankMoves.push({
          bankDate: new Date(year, date[1] - 1, date[0]),
          bankAmount: row[4],
          operationNumber: parseInt(row[1]),
          clientName: row[3].replace('Transferencia De ', '')
        })
      }
    }

    const bankMovesCount = await Transfers.countDocuments({
      emissionDate: dateRange,
      operationNumber: { $exists: true }
    })

    if (bankMovesCount < bankMoves.length) {
      bankMoves = bankMoves.slice(bankMovesCount)
      const transfers = await Transfers.find({
        emissionDate: {
          $gte: moment(`${year}-${month}-01`)
            .startOf('day')
            .subtract(3, 'day')
            .toDate(),
          $lte: moment(`${year}-${month}-01`)
            .endOf('month')
            .endOf('day')
            .add(1, 'day')
            .toDate()
        },
        verified: false,
        dteNumber: { $exists: true }
      })

      const matches = []
      const noMatches = []
      for (let move of bankMoves) {
        const startDate = moment(move.bankDate).subtract(3, 'day')
        const endDate = moment(move.bankDate).add(1, 'day')
        const matchTransfer = transfers.find(
          t =>
            moment(t.emissionDate).diff(startDate) >= 0 &&
            moment(t.emissionDate).diff(endDate) <= 0 &&
            t.amount == move.bankAmount
        )
        if (matchTransfer) {
          move.verified = true
          matches.push(Transfers.findByIdAndUpdate(matchTransfer._id, move))
        } else {
          move.emissionDate = move.bankDate
          move.verified = false
          noMatches.push(move)
        }
      }

      await Transfers.insertMany(noMatches)
      await Promise.all(matches)
    }

    return await Transfers.find({
      emissionDate: dateRange
    })
  } catch (error) {
    throw error
  }
}

export default {
  ...mapBaseService(Transfers),
  getDocs,
  uploadFile
}
