const config = require('../config')

// 用 code 换取 openid（微信 code2session）
// Node 18+ 内置 fetch
async function code2session(code) {
  const url = 'https://api.weixin.qq.com/sns/jscode2session'
    + `?appid=${config.wx.appid}`
    + `&secret=${config.wx.secret}`
    + `&js_code=${code}`
    + '&grant_type=authorization_code'

  const res = await fetch(url)
  const data = await res.json()

  if (data.errcode) {
    throw new Error(`微信登录失败: ${data.errcode} ${data.errmsg}`)
  }
  // 返回 { openid, session_key, unionid? }
  return data
}

module.exports = { code2session }
