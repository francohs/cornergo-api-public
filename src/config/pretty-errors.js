const { PrettyError } = require('pretty-error')

const pe = new PrettyError()
pe.skipNodeFiles()
pe.skipPackage('express')

module.exports = pe
