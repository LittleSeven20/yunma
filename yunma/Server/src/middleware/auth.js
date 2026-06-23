const { verify } = require('../utils/jwt')

// 校验 Authorization: Bearer <token>，挂载 req.userId
module.exports = function auth(req, res, next) {
  const header = req.headers['authorization'] || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''

  if (!token) {
    return res.status(401).json({ code: 401, message: '未登录' })
  }

  try {
    const payload = verify(token)
    req.userId = payload.userId
    req.openid = payload.openid
    next()
  } catch (err) {
    return res.status(401).json({ code: 401, message: 'token 无效或已过期' })
  }
}
