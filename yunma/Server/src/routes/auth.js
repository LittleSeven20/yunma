const express = require('express')
const router = express.Router()
const config = require('../config')
const { getCollection, save } = require('../fileDB')
const { code2session } = require('../utils/wx')
const { sign } = require('../utils/jwt')
const { ok, fail } = require('../utils/response')

// POST /v1/auth/login  { code }
// 本地开发（无微信 appid/secret）时，用 code 直接作为 openid，免真实换取
router.post('/login', async (req, res) => {
  try {
    const { code } = req.body
    if (!code) return fail(res, '缺少 code')

    let openid
    if (config.wx.appid && config.wx.secret) {
      const session = await code2session(code)
      openid = session.openid
    } else {
      // 开发模式：用 code 当作稳定 openid（同一设备 code 不同，故用固定 dev openid）
      openid = 'dev_' + code.slice(0, 16)
    }

    const users = getCollection('users')
    let user = users.find(u => u.openid === openid)
    if (!user) {
      user = {
        id: 'u_' + Date.now(),
        openid,
        dueDate: '',
        lmpDate: '',
        profileUpdatedAt: 0
      }
      users.push(user)
      save()
    }

    const token = sign({ userId: user.id, openid })
    ok(res, {
      token,
      profile: { dueDate: user.dueDate, lmpDate: user.lmpDate }
    })
  } catch (err) {
    fail(res, err.message, 500)
  }
})

module.exports = router
