const dteTypeNames = {
  33: 'Factura',
  34: 'Factura exenta',
  39: 'Boleta',
  41: 'Boleta exenta',
  52: 'Guía de despacho',
  56: 'Nota de débito',
  61: 'Nota de cédito'
}

const taxes = {
  18: { rate: 5, name: 'CARNE' },
  19: { rate: 12, name: 'HARINA' },
  24: { rate: 31.5, name: 'LICORES' },
  25: { rate: 20.5, name: 'VINOS' },
  26: { rate: 20.5, name: 'CERVEZAS' },
  27: { rate: 10, name: 'AZUCAR BAJA' },
  35: { rate: 10, name: 'AZUCAR BAJA' },
  271: { rate: 18, name: 'AZUCAR ALTA' }
}

const paymentMethods = [null, 'Contado', 'Crédito', 'Sin Costo']

module.exports = {
  dteTypeNames,
  taxes,
  paymentMethods
}
