const { getNavBarInfo } = require('../../utils/navbar.js')
const weight = require('../../utils/weight.js')

// 图表画布尺寸（SVG 坐标单位）
const CHART_W = 700
const CHART_H = 360

Page({
  data: {
    statusBarHeight: 20,
    navBarHeight: 44,
    groups: [],       // 按月分组
    isEmpty: false,
    // 概览
    latest: '--',
    totalChange: '0.0',
    recordCount: 0,
    // 折线图
    chartRange: 'week7',   // week7 | month | all
    chartW: CHART_W,
    chartH: CHART_H,
    chart: null
  },

  onLoad() {
    this.setData(getNavBarInfo())
    this.loadData()
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const rows = weight.buildRows() // 降序，含变化
    if (rows.length === 0) {
      this.setData({ groups: [], isEmpty: true, latest: '--', totalChange: '0.0', recordCount: 0, chart: { empty: true } })
      return
    }

    // 概览：最新体重、累计变化（最新 - 最早）
    const asc = weight.sortedAsc()
    const latest = asc[asc.length - 1].value
    const first = asc[0].value
    const totalDiff = (parseFloat(latest) - parseFloat(first)).toFixed(1)
    const totalChange = (totalDiff > 0 ? '+' : '') + totalDiff

    // 按月分组
    const map = {}
    const order = []
    rows.forEach(r => {
      const month = r.date.slice(0, 7)
      if (!map[month]) { map[month] = []; order.push(month) }
      map[month].push({
        date: r.date,
        dayLabel: this.dayLabel(r.date),
        value: r.value,
        change: r.change,
        trend: r.trend
      })
    })

    const groups = order.map((month, idx) => ({
      month,
      monthLabel: this.monthLabel(month),
      expanded: idx === 0,
      count: map[month].length,
      list: map[month]
    }))

    this.setData({
      groups,
      isEmpty: false,
      latest,
      totalChange,
      recordCount: rows.length,
      chart: weight.buildChartSvg(this.data.chartRange, CHART_W, CHART_H)
    })
  },

  // 切换折线图时间范围
  switchRange(e) {
    const range = e.currentTarget.dataset.range
    if (range === this.data.chartRange) return
    this.setData({
      chartRange: range,
      chart: weight.buildChartSvg(range, CHART_W, CHART_H)
    })
  },

  toggleGroup(e) {
    const month = e.currentTarget.dataset.month
    const groups = this.data.groups.map(g => {
      if (g.month === month) g.expanded = !g.expanded
      return g
    })
    this.setData({ groups })
  },

  monthLabel(month) {
    const [y, m] = month.split('-')
    return `${y}年${parseInt(m)}月`
  },

  dayLabel(dateStr) {
    const today = this.formatDate(new Date())
    const yesterday = this.formatDate(new Date(Date.now() - 86400000))
    if (dateStr === today) return '今天'
    if (dateStr === yesterday) return '昨天'
    const d = new Date(dateStr)
    const weekMap = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    return `${dateStr.slice(5)} ${weekMap[d.getDay()]}`
  },

  formatDate(date) {
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const d = String(date.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  },

  goBack() {
    wx.navigateBack()
  }
})
