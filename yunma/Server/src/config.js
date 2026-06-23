require('dotenv').config()

module.exports = {
  port: process.env.PORT || 3000,
  host: process.env.HOST || '127.0.0.1',
  // 存储模式：file（本地文件，免数据库，默认） | mongo（生产用 MongoDB）
  storage: process.env.STORAGE || 'file',
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pregnancy',
  wx: {
    appid: process.env.WX_APPID || '',
    secret: process.env.WX_SECRET || ''
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'dev_secret_change_me',
    expiresIn: process.env.JWT_EXPIRES_IN || '30d'
  },
  // 淘宝客（阿里妈妈）配置，密钥仅存于 .env，绝不下发前端
  taobao: {
    appKey: process.env.TAOBAO_APP_KEY || '',
    appSecret: process.env.TAOBAO_APP_SECRET || '',
    pid: process.env.TAOBAO_PID || '',
    adzoneId: process.env.TAOBAO_ADZONE_ID || '',
    session: process.env.TAOBAO_SESSION || '',
    refreshToken: process.env.TAOBAO_REFRESH_TOKEN || '',
    gateway: process.env.TAOBAO_GATEWAY || 'https://eco.taobao.com/router/rest'
  }
}
