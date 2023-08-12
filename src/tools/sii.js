const dteTypeCodes = {
  'Factura Electronica': 33,
  'Factura Exenta Electronica': 34,
  'Boleta Electronica': 39,
  'Boleta Exenta Electronica': 41,
  'Guia de Despacho': 52,
  'Nota de Debito': 56,
  'Nota de Credito': 61
}

const dteTypeNames = {
  33: 'Factura Electronica',
  34: 'Factura Exenta Electronica',
  39: 'Boleta Electronica',
  41: 'Boleta Exenta Electronica',
  52: 'Guia de Despacho',
  56: 'Nota de Debito',
  61: 'Nota de Credito'
}

const taxes = {
  14: { rate: 1.2, name: 'CIGARROS' },
  18: { rate: 5, name: 'CARNE' },
  19: { rate: 12, name: 'HARINA' },
  24: { rate: 31.5, name: 'LICORES' },
  25: { rate: 20.5, name: 'VINOS' },
  26: { rate: 20.5, name: 'CERVEZAS' },
  27: { rate: 10, name: 'AZUCAR BAJA' },
  35: { rate: 10, name: 'AZUCAR BAJA' },
  271: { rate: 18, name: 'AZUCAR ALTA' }
}

const paymentMethods = [null, 'Contado', 'Credito', 'Sin Costo']

export default {
  dteTypeCodes,
  dteTypeNames,
  taxes,
  paymentMethods
}
