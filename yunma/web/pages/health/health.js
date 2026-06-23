const app = getApp()
const { getNavBarInfo } = require('../../utils/navbar.js')
const fetal = require('../../utils/fetal.js')
const weight = require('../../utils/weight.js')
const glucose = require('../../utils/glucose.js')

Page({
  data: {
    statusBarHeight: 20,
    navBarHeight: 44,
    fetalUnlocked: false,
    weightCount: 0,
    weightChange: '0.0',
    weightChart: null,
    systolic: 118,
    diastolic: 75,
    bpLastTime: '今天 09:30',
    bpHasData: false,
    // 血糖
    glucoseValue: '--',
    glucosePeriodText: '空腹',
    glucoseLastTime: '暂无记录',
    glucoseLevelText: '正常',
    glucoseLevelClass: 'badge-success',
    glucoseHasData: false,
    fetalMovement: 12,
    showPanel: false,
    today: '',
    recordDate: '',
    inputWeight: '',
    inputSystolic: '',
    inputDiastolic: ''
  },

  onLoad() {
    this.setData(getNavBarInfo())
    this.setData({ today: this.formatDate(new Date()) })
    this.updateFetalUnlockState()
    this.loadHealthData()
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 1, hidden: false })
    }
    this.updateFetalUnlockState()
    this.loadHealthData()
  },

  updateFetalUnlockState() {
    const dueDate = app.globalData.dueDate
    let fetalUnlocked = false
    if (dueDate) {
      const totalDays = 280
      const due = new Date(dueDate)
      const today = new Date()
      let remaining = Math.ceil((due - today) / (1000 * 60 * 60 * 24))
      if (remaining < 0) remaining = 0
      if (remaining > totalDays) remaining = totalDays
      const passed = totalDays - remaining
      fetalUnlocked = Math.floor(passed / 7) >= 28
    }
    this.setData({ fetalUnlocked })
  },

  // 加载健康数据
  loadHealthData() {
    // ---------- 体重 ----------
    const allRows = weight.buildRows() // 降序，含变化
    if (allRows.length > 0) {
      // 卡片展示最近7周迷你折线图
      const change = this.calcMonthlyChange(weight.sortedAsc())
      this.setData({
        weightChart: weight.buildChartSvg('week7', 700, 320),
        weightCount: allRows.length,
        weightChange: change
      })
    } else {
      this.setData({ weightChart: { empty: true }, weightCount: 0 })
    }

    // ---------- 血压 ----------
    const bpHistory = (wx.getStorageSync('bpHistory') || [])
      .slice()
      .sort((a, b) => a.date < b.date ? -1 : 1)
    if (bpHistory.length > 0) {
      const latest = bpHistory[bpHistory.length - 1]
      this.setData({
        bpHasData: true,
        systolic: latest.systolic || this.data.systolic,
        diastolic: latest.diastolic || this.data.diastolic,
        bpLastTime: this.dateLabel(latest.date)
      })
    } else {
      this.setData({
        bpHasData: false,
        systolic: '--',
        diastolic: '--',
        bpLastTime: '暂无记录'
      })
    }

    // ---------- 血糖 ----------
    const gLatest = glucose.latest()
    if (gLatest) {
      const lv = glucose.level(gLatest.value, gLatest.period)
      this.setData({
        glucoseHasData: true,
        glucoseValue: gLatest.value,
        glucosePeriodText: glucose.periodLabel(gLatest.period),
        glucoseLastTime: this.dateLabel(gLatest.date),
        glucoseLevelText: glucose.levelText(lv),
        glucoseLevelClass: lv === 'high' ? 'badge-warn' : lv === 'low' ? 'badge-warn' : 'badge-success'
      })
    } else {
      this.setData({
        glucoseHasData: false,
        glucoseValue: '--',
        glucosePeriodText: '空腹',
        glucoseLastTime: '暂无记录',
        glucoseLevelText: '未记录',
        glucoseLevelClass: 'badge-muted'
      })
    }

    // ---------- 胎动 ----------
    if (this.data.fetalUnlocked) {
      this.setData({ fetalMovement: fetal.todayCount() })
    }
  },

  // 计算近一个月体重变化
  calcMonthlyChange(asc) {
    if (asc.length < 2) return '0.0'
    const latest = asc[asc.length - 1]
    const monthAgo = this.formatDate(new Date(Date.now() - 30 * 86400000))
    // 找一个月前最近的一条
    let base = asc[0]
    for (const item of asc) {
      if (item.date <= monthAgo) base = item
      else break
    }
    const diff = (parseFloat(latest.value) - parseFloat(base.value)).toFixed(1)
    return (diff > 0 ? '+' : '') + diff
  },

  // 日期转友好标签（今天/昨天/月-日）
  dateLabel(dateStr) {
    const today = this.formatDate(new Date())
    const yesterday = this.formatDate(new Date(Date.now() - 86400000))
    if (dateStr === today) return '今天'
    if (dateStr === yesterday) return '昨天'
    return dateStr.slice(5) // MM-DD
  },

  showRecordPanel() {
    // 默认记录日期为今天
    this.setData({ showPanel: true, recordDate: this.formatDate(new Date()) })
    this.toggleTabBar(true)
  },

  hideRecordPanel() {
    this.setData({ showPanel: false })
    this.toggleTabBar(false)
  },

  onRecordDateChange(e) {
    this.setData({ recordDate: e.detail.value })
  },

  // 控制 tabBar 显隐（自定义 tabBar 在原生层，需主动隐藏才能被弹窗覆盖）
  toggleTabBar(hidden) {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ hidden })
    }
  },

  onWeightInput(e) {
    this.setData({ inputWeight: e.detail.value })
  },

  onSystolicInput(e) {
    this.setData({ inputSystolic: e.detail.value })
  },

  onDiastolicInput(e) {
    this.setData({ inputDiastolic: e.detail.value })
  },

  // 保存记录
  saveRecord() {
    const { inputWeight, inputSystolic, inputDiastolic, recordDate } = this.data

    if (!recordDate) {
      wx.showToast({ title: '请选择日期', icon: 'none' })
      return
    }
    if (!inputWeight && !inputSystolic && !inputDiastolic) {
      wx.showToast({ title: '请至少填写一项', icon: 'none' })
      return
    }

    const today = this.formatDate(new Date())
    const healthData = wx.getStorageSync('healthData') || {}
    const update = {}

    // ---------- 体重：按日期写入历史 ----------
    if (inputWeight) {
      const weightHistory = wx.getStorageSync('weightHistory') || []
      // 同一天已有记录则覆盖，否则新增
      const idx = weightHistory.findIndex(w => w.date === recordDate)
      if (idx > -1) {
        weightHistory[idx].value = inputWeight
        weightHistory[idx].updatedAt = Date.now()
      } else {
        weightHistory.push({ date: recordDate, value: inputWeight, updatedAt: Date.now() })
      }
      wx.setStorageSync('weightHistory', weightHistory)
      // 最新一条（按日期排序后取最后）作为当前体重
      const latest = weightHistory.slice().sort((a, b) => a.date < b.date ? -1 : 1).pop()
      healthData.weight = latest.value
      healthData.weightDate = latest.date
    }

    // ---------- 血压：按日期写入历史 ----------
    if (inputSystolic || inputDiastolic) {
      const bpHistory = wx.getStorageSync('bpHistory') || []
      const idx = bpHistory.findIndex(b => b.date === recordDate)
      let sys = inputSystolic ? parseInt(inputSystolic) : (idx > -1 ? bpHistory[idx].systolic : null)
      let dia = inputDiastolic ? parseInt(inputDiastolic) : (idx > -1 ? bpHistory[idx].diastolic : null)

      // 防护：收缩压（高压）应大于舒张压（低压），若填反则自动交换
      if (sys != null && dia != null && sys < dia) {
        const t = sys; sys = dia; dia = t
      }

      const entry = {
        date: recordDate,
        systolic: sys,
        diastolic: dia,
        updatedAt: Date.now()
      }
      if (idx > -1) bpHistory[idx] = entry
      else bpHistory.push(entry)
      wx.setStorageSync('bpHistory', bpHistory)
      // 最新一条作为当前血压
      const latest = bpHistory.slice().sort((a, b) => a.date < b.date ? -1 : 1).pop()
      healthData.systolic = latest.systolic
      healthData.diastolic = latest.diastolic
      healthData.bpDate = latest.date
    }

    healthData.lastUpdate = today
    wx.setStorageSync('healthData', healthData)

    this.setData({
      showPanel: false,
      inputWeight: '',
      inputSystolic: '',
      inputDiastolic: ''
    })
    this.toggleTabBar(false)
    this.loadHealthData()

    wx.showToast({ title: '记录成功', icon: 'success' })
  },

  // 记录胎动
  recordFetalMovement() {
    const count = fetal.addFetalLog()
    this.setData({ fetalMovement: count })
    wx.showToast({ title: `已记录 ${count} 次`, icon: 'none' })
  },

  goToBloodPressure() {
    wx.navigateTo({ url: '/pages/health/blood-pressure' })
  },

  goToGlucose() {
    wx.navigateTo({ url: '/pages/health/glucose' })
  },

  goToWeight() {
    wx.navigateTo({ url: '/pages/health/weight' })
  },

  goToFetal() {
    wx.navigateTo({ url: '/pages/health/fetal' })
  },

  preventMove() {},

  formatDate(date) {
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const d = String(date.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  },

  formatTime(date) {
    const h = String(date.getHours()).padStart(2, '0')
    const min = String(date.getMinutes()).padStart(2, '0')
    return `今天 ${h}:${min}`
  }
})
