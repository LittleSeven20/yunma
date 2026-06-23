// ============================================
// 网络请求封装：统一基址、token、错误处理
// ============================================

// 本地开发：指向本地服务器；上线改为 HTTPS 域名
// 开发者工具需勾选「不校验合法域名」才能请求 http://localhost
const BASE_URL = 'http://localhost:3000/v1'
const TOKEN_KEY = 'auth_token'

// 获取/设置 token
function getToken() {
  return wx.getStorageSync(TOKEN_KEY) || ''
}
function setToken(token) {
  wx.setStorageSync(TOKEN_KEY, token)
}

// 基础请求
function request(options) {
  const { url, method = 'GET', data = {}, auth = true } = options

  return new Promise((resolve, reject) => {
    const header = { 'Content-Type': 'application/json' }
    if (auth) {
      const token = getToken()
      if (token) header['Authorization'] = 'Bearer ' + token
    }

    wx.request({
      url: BASE_URL + url,
      method,
      data,
      header,
      timeout: 15000,
      success: (res) => {
        const body = res.data || {}
        if (res.statusCode === 200 && body.code === 0) {
          resolve(body.data)
        } else if (res.statusCode === 401) {
          // token 失效，触发重新登录
          reLogin().then(() => reject(new Error('TOKEN_EXPIRED')))
        } else {
          reject(new Error(body.message || '请求失败'))
        }
      },
      fail: (err) => reject(err)
    })
  })
}

// 登录：code 换 token
function login() {
  return new Promise((resolve, reject) => {
    wx.login({
      success: (res) => {
        if (!res.code) return reject(new Error('获取 code 失败'))
        request({
          url: '/auth/login',
          method: 'POST',
          data: { code: res.code },
          auth: false
        }).then((data) => {
          if (data && data.token) setToken(data.token)
          resolve(data)
        }).catch(reject)
      },
      fail: reject
    })
  })
}

// 静默重新登录
function reLogin() {
  return login().catch(() => {})
}

module.exports = {
  request,
  login,
  getToken,
  setToken,
  BASE_URL
}
