const app = getApp()
const { getNavBarInfo } = require('../../utils/navbar.js')

Page({
  data: {
    statusBarHeight: 20,
    navBarHeight: 44,
    mode: 'lmp',          // lmp 末次月经 | due 预产期
    selectedDate: '',
    startDate: '',
    endDate: '',
    previewDue: '',
    previewWeek: 0,
    previewDay: 0
  },

  onLoad() {
    this.setData(getNavBarInfo())
    this.initDateRange()
  },

  // 初始化日期选择范围
  initDateRange() {
    const today = new Date()
    const start = new Date()
    const end = new Date()

    if (this.data.mode === 'lmp') {
      // 末次月经：最早 320 天前，最晚今天
      start.setDate(today.getDate() - 320)
      this.setData({
        startDate: app.formatDate(start),
        endDate: app.formatDate(today)
      })
    } else {
      // 预产期：从今天到 280 天后
      end.setDate(today.getDate() + 280)
      this.setData({
        startDate: app.formatDate(today),
        endDate: app.formatDate(end)
      })
    }
  },

  // 切换录入方式
  switchMode(e) {
    const mode = e.currentTarget.dataset.mode
    if (mode === this.data.mode) return
    this.setData({ mode, selectedDate: '', previewDue: '', previewWeek: 0, previewDay: 0 })
    this.initDateRange()
  },

  // 选择日期
  onDateChange(e) {
    const selectedDate = e.detail.value
    this.setData({ selectedDate })
    this.updatePreview(selectedDate)
  },

  // 计算预览（不写入存储）
  updatePreview(dateStr) {
    const totalDays = 280
    let dueDate

    if (this.data.mode === 'lmp') {
      const d = new Date(dateStr)
      d.setDate(d.getDate() + totalDays)
      dueDate = app.formatDate(d)
    } else {
      dueDate = dateStr
    }

    const due = new Date(dueDate)
    const today = new Date()
    let remaining = Math.ceil((due - today) / (1000 * 60 * 60 * 24))
    if (remaining < 0) remaining = 0
    if (remaining > totalDays) remaining = totalDays
    const passed = totalDays - remaining

    this.setData({
      previewDue: dueDate,
      previewWeek: Math.floor(passed / 7),
      previewDay: passed % 7
    })
  },

  // 确认
  confirm() {
    const { mode, selectedDate } = this.data
    if (!selectedDate) {
      wx.showToast({ title: '请先选择日期', icon: 'none' })
      return
    }

    app.savePregnancyDate(mode === 'lmp' ? 'lmp' : 'due', selectedDate)
    app.globalData.needOnboarding = false

    wx.showToast({ title: '设置成功', icon: 'success' })
    setTimeout(() => {
      wx.reLaunch({ url: '/pages/home/home' })
    }, 600)
  }
})
