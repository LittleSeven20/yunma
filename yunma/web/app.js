const { generateCheckupPlan } = require('./utils/checkupSchedule.js')

App({
  globalData: {
    userInfo: null,
    // 预产期（从本地存储读取，新用户为空）
    dueDate: '',
    // 末次月经
    lmpDate: '',
    // 孕周相关
    gestationalWeek: 0,
    gestationalDay: 0
  },

  onLaunch() {
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo) {
      this.globalData.userInfo = userInfo
    }

    // 读取已保存的预产期（纯本地存储）
    const dueDate = wx.getStorageSync('dueDate')
    const lmpDate = wx.getStorageSync('lmpDate')

    if (dueDate) {
      this.globalData.dueDate = dueDate
      this.globalData.lmpDate = lmpDate || ''
      this.calculateGestationalWeek()
      // 老用户补偿：有预产期但还没生成产检计划时自动补生成
      this.ensureCheckupPlan()
    } else {
      // 新用户，跳转到引导页录入日期
      this.globalData.needOnboarding = true
      wx.reLaunch({ url: '/pages/onboarding/onboarding' })
    }
  },

  // 老用户补偿：检测到有孕期日期但缺产检计划时自动补生成
  ensureCheckupPlan() {
    const existPlan = wx.getStorageSync('checkupPlan') || []
    if (existPlan.length > 0) return // 已有计划，无需补偿

    // 优先用 lmpDate；若老用户只存了 dueDate，则反推 lmp（预产期 - 280 天）
    let lmpDate = this.globalData.lmpDate
    if (!lmpDate && this.globalData.dueDate) {
      const d = new Date(this.globalData.dueDate)
      d.setDate(d.getDate() - 280)
      lmpDate = this.formatDate(d)
      this.globalData.lmpDate = lmpDate
      wx.setStorageSync('lmpDate', lmpDate)
    }

    if (lmpDate) {
      this.generateCheckupReminders(lmpDate)
    }
  },

  // 计算当前孕周
  calculateGestationalWeek() {
    const dueDate = new Date(this.globalData.dueDate)
    const today = new Date()
    const totalDays = 280
    let remainingDays = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24))
    if (remainingDays < 0) remainingDays = 0
    if (remainingDays > totalDays) remainingDays = totalDays
    const passedDays = totalDays - remainingDays

    this.globalData.gestationalWeek = Math.floor(passedDays / 7)
    this.globalData.gestationalDay = passedDays % 7
  },

  // 保存孕期基准日期（引导页 / 设置页调用）
  // type: 'lmp' 按末次月经 | 'due' 按预产期
  savePregnancyDate(type, dateStr) {
    let dueDate = dateStr
    let lmpDate = ''

    if (type === 'lmp') {
      lmpDate = dateStr
      // 预产期 = 末次月经 + 280 天
      const d = new Date(dateStr)
      d.setDate(d.getDate() + 280)
      dueDate = this.formatDate(d)
    } else {
      // 按预产期反推末次月经 = 预产期 - 280 天
      const d = new Date(dateStr)
      d.setDate(d.getDate() - 280)
      lmpDate = this.formatDate(d)
    }

    this.globalData.dueDate = dueDate
    this.globalData.lmpDate = lmpDate
    wx.setStorageSync('dueDate', dueDate)
    wx.setStorageSync('lmpDate', lmpDate)
    wx.setStorageSync('profileUpdatedAt', Date.now())
    this.calculateGestationalWeek()

    // 根据末次月经自动生成整套产检计划写入日历
    this.generateCheckupReminders(lmpDate)

    return { dueDate, lmpDate }
  },

  // 按产检规范生成产检提醒，合并进日历的 checkupPlan
  // 保留用户已标记的"已完成"状态，避免重新生成时丢失
  generateCheckupReminders(lmpDate) {
    if (!lmpDate) return
    const plan = generateCheckupPlan(lmpDate)

    // 合并旧的完成状态
    const oldPlan = wx.getStorageSync('checkupPlan') || []
    const doneMap = {}
    oldPlan.forEach(item => { if (item.done) doneMap[item.id] = true })
    plan.forEach(item => { if (doneMap[item.id]) item.done = true })

    wx.setStorageSync('checkupPlan', plan)
  },

  formatDate(date) {
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const d = String(date.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  }
})
