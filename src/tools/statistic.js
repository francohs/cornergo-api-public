const getMode = items => {
  const ocurrences = {}

  for (let key of items) {
    if (ocurrences[key]) {
      ocurrences[key] += 1
    } else {
      ocurrences[key] = 1
    }
  }

  let maxKey = null
  let maxValue = 0

  for (let key in ocurrences) {
    if (ocurrences[key] >= maxValue) {
      maxKey = key
      maxValue = ocurrences[key]
    }
  }

  return maxKey
}

module.exports = {
  getMode
}
