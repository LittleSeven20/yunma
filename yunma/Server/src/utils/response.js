// 统一响应格式：{ code, message, data, serverTime }
function ok(res, data = {}) {
  res.json({ code: 0, message: 'ok', data, serverTime: Date.now() })
}

function fail(res, message = '请求失败', status = 400) {
  res.status(status).json({ code: status, message, serverTime: Date.now() })
}

module.exports = { ok, fail }
