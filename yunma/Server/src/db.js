const mongoose = require('mongoose')
const config = require('./config')

async function connectDB() {
  try {
    await mongoose.connect(config.mongoUri)
    console.log('[DB] MongoDB 已连接:', config.mongoUri)
  } catch (err) {
    console.error('[DB] 连接失败:', err.message)
    process.exit(1)
  }
}

module.exports = { connectDB }
