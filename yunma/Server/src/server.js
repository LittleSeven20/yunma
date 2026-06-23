const express = require('express')
const cors = require('cors')
const config = require('./config')
const auth = require('./middleware/auth')

const app = express()

app.use(cors())
app.use(express.json())

// 健康检查
app.get('/', (req, res) => {
  res.json({ code: 0, message: '孕妈健康管理服务运行中', storage: config.storage, serverTime: Date.now() })
})

// 路由（统一前缀 /v1）
app.use('/v1/auth', require('./routes/auth'))           // 登录，无需鉴权
app.use('/v1/profile', auth, require('./routes/profile'))
app.use('/v1/reminders', auth, require('./routes/reminders'))
app.use('/v1/checkups', auth, require('./routes/checkups'))
app.use('/v1/health', auth, require('./routes/health'))

// 404
app.use((req, res) => {
  res.status(404).json({ code: 404, message: '接口不存在' })
})

// 全局错误兜底
app.use((err, req, res, next) => {
  console.error('[ERROR]', err)
  res.status(500).json({ code: 500, message: '服务器内部错误' })
})

// 启动：file 模式无需数据库；mongo 模式连接 MongoDB
function start() {
  app.listen(config.port, config.host, () => {
    console.log(`[Server] 已启动: http://${config.host}:${config.port}  存储模式: ${config.storage}`)
  })
}

if (config.storage === 'mongo') {
  const { connectDB } = require('./db')
  connectDB().then(start)
} else {
  const { load } = require('./fileDB')
  load()
  console.log('[DB] 使用本地文件存储（data.json）')
  start()
}
