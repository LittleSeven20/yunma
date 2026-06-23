# 孕妈健康管理 - 后端服务

Node.js + Express + MongoDB，为小程序提供后端服务。

## 目录结构

```
Server/
├── src/
│   ├── server.js          入口，组装中间件与路由
│   ├── config.js          配置（读取 .env）
│   ├── db.js              MongoDB 连接
│   ├── models/            数据模型
│   │   ├── User.js        用户 + 孕期基准
│   │   ├── Reminder.js    自定义提醒
│   │   ├── Checkup.js     产检 done 状态
│   │   └── HealthLog.js   健康记录
│   ├── routes/            路由
│   │   ├── auth.js        登录
│   │   ├── profile.js     孕期基准
│   │   ├── reminders.js   提醒增删改查
│   │   ├── checkups.js    产检状态
│   │   ├── health.js      健康记录
│   │   └── sync.js        已移除
│   ├── middleware/auth.js JWT 鉴权
│   └── utils/             wx登录 / jwt / 响应
├── .env.example           配置模板
└── package.json
```

## 启动步骤（本地开发 · 免数据库，推荐）

本地开发默认使用**文件存储**（数据存 `Server/data.json`），无需安装 MongoDB，开箱即用：

1. 安装依赖
   ```bash
   npm install
   ```

2. 配置环境变量
   ```bash
   cp .env.example .env
   # 本地开发保持 STORAGE=file、WX_APPID/WX_SECRET 留空即可
   ```

3. 启动
   ```bash
   npm start      # 或 npm run dev（自动重启）
   ```

服务运行在 `http://localhost:3000`。控制台会显示「存储模式: file」。

### 本地登录说明
- 本地未配置微信 appid/secret 时，`/v1/auth/login` 走**开发登录模式**：用传入的 code 生成稳定 openid，免真实换取，方便联调。
- 上线时在 `.env` 填入真实 `WX_APPID`、`WX_SECRET`，自动切换为真实微信登录。

## 切换到 MongoDB（生产）

1. 安装并启动 MongoDB
   ```bash
   brew tap mongodb/brew
   brew install mongodb-community
   brew services start mongodb-community
   ```
2. `.env` 设置 `STORAGE=mongo`，并配置 `MONGODB_URI`
3. `npm start`

## 小程序连接本地服务器

1. 把小程序 `web/utils/request.js` 的 `BASE_URL` 改为：
   ```
   http://localhost:3000/v1
   ```
2. 微信开发者工具 → 右上角「详情」→ 本地设置 → 勾选**「不校验合法域名、web-view…」**
   （本地 http 地址无法配置为合法域名，仅开发期这样用）
3. 上线时需将后端部署到 HTTPS 域名，并在微信公众平台配置 request 合法域名。

## 旧启动步骤（MongoDB）

## 接口一览（前缀 /v1）

| 方法 | 路径 | 鉴权 | 说明 |
|------|------|------|------|
| POST | /auth/login | 否 | code 换 token |
| GET  | /profile | 是 | 获取孕期基准 |
| PUT  | /profile | 是 | 更新预产期/末次月经 |
| GET  | /checkups | 是 | 产检状态列表 |
| PATCH| /checkups/:id | 是 | 更新单条产检 done |
| GET  | /reminders?since= | 是 | 增量拉取提醒 |
| POST | /reminders | 是 | 新增提醒 |
| PUT  | /reminders/:id | 是 | 更新提醒 |
| DELETE | /reminders/:id | 是 | 软删除提醒 |
| GET  | /health?since=&kind= | 是 | 拉取健康记录 |
| POST | /health | 是 | 上报健康记录 |
统一响应：`{ code, message, data, serverTime }`，`code: 0` 为成功。

## 与小程序对接

1. 小程序 `web/utils/request.js` 的 `BASE_URL` 改为本服务地址
   （开发期填本机/内网；上线需 HTTPS 域名并在微信后台配置 request 合法域名）
```
