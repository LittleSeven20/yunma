const { getNavBarInfo } = require('../../utils/navbar.js')
const fetal = require('../../utils/fetal.js')

// 今日胎动正常参考：≥30 次正常，10–29 偏少，<10 需留意（简化版日常参考）
function judge(count) {
  if (count >= 30) return { text: '今日胎动正常', level: 'normal' }
  if (count >= 10) return { text: '胎动偏少，建议多留意', level: 'mid' }
  return { text: '胎动较少，请关注', level: 'low' }
}

Page({
  data: {
    statusBarHeight: 20,
    navBarHeight: 44,
    todayCount: 0,
    statusText: '',
    statusLevel: 'normal',
    segments: [],
    segMax: 1,
    trend: [],
    trendMax: 1,
    history: [],
    isEmpty: false,
    // 补录弹窗
    showAdd: false,
    addDate: '',
    addCount: '',
    today: ''
  },

  onLoad() {
    this.setData(getNavBarInfo())
    this.setData({ today: fetal.formatDate(new Date()) })
    this.loadData()
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const todayCount = fetal.todayCount()
    const j = judge(todayCount)

    // 时段分布
    const segments = fetal.todaySegments()
    const segMax = Math.max(1, ...segments.map(s => s.count))

    // 7 天趋势
    const trend = fetal.recentTrend(7)
    const trendMax = Math.max(1, ...trend.map(t => t.count))
    // 计算每个柱子高度百分比
    const trendBars = trend.map(t => ({
      ...t,
      heightPct: Math.round((t.count / trendMax) * 100)
    }))

    // 历史列表（倒序）
    const history = fetal.dailyHistory().map(h => ({
      ...h,
      label: this.dayLabel(h.date)
    }))

    this.setData({
      todayCount,
      statusText: j.text,
      statusLevel: j.level,
      segments,
      segMax,
      trend: trendBars,
      trendMax,
      history,
      isEmpty: history.length === 0
    })
  },

  // 在详情页也可以补记一次
  recordOnce() {
    fetal.addFetalLog()
    this.loadData()
    wx.showToast({ title: '已记录', icon: 'none' })
  },

  // ---------- 补录历史 ----------
  showAddPanel() {
    const yesterday = fetal.formatDate(new Date(Date.now() - 86400000))
    this.setData({ showAdd: true, addDate: yesterday, addCount: '' })
  },

  hideAddPanel() {
    this.setData({ showAdd: false })
  },

  onAddDateChange(e) {
    this.setData({ addDate: e.detail.value })
  },

  onAddCountInput(e) {
    this.setData({ addCount: e.detail.value })
  },

  saveAdd() {
    const { addDate, addCount } = this.data
    if (!addDate) {
      wx.showToast({ title: '请选择日期', icon: 'none' })
      return
    }
    if (addCount === '' || parseInt(addCount) < 0) {
      wx.showToast({ title: '请输入次数', icon: 'none' })
      return
    }
    fetal.setDayCount(addDate, addCount)
    this.setData({ showAdd: false })
    this.loadData()
    wx.showToast({ title: '已保存', icon: 'success' })
  },

  preventMove() {},

  dayLabel(dateStr) {
    const today = fetal.formatDate(new Date())
    const yesterday = fetal.formatDate(new Date(Date.now() - 86400000))
    if (dateStr === today) return '今天'
    if (dateStr === yesterday) return '昨天'
    const d = new Date(dateStr)
    const weekMap = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    return `${dateStr.slice(5)} ${weekMap[d.getDay()]}`
  },

  goBack() {
    wx.navigateBack()
  }
})
