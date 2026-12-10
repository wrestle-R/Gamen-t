const path = require("node:path")
const { getDefaultConfig } = require("expo/metro-config")

const config = getDefaultConfig(__dirname)
config.watchFolders = [...(config.watchFolders ?? []), path.join(__dirname, "../next/lib")]

module.exports = config
