const { getNavBarInfo } = require('../../utils/navbar.js')

Page({
  data: {
    statusBarHeight: 20,
    navBarHeight: 44,
    groups: [],     // [{ month: '2026-03', monthLabel: '2026年3月', expanded: true, count: n, list: [...] }]
    isEmpty: false
  },

  onLoad() {
    this.setData(getNavBarInfo())
    this.loadGroups()
  },

  onShow() {
    this.loadGroups()
  },

  // 读取血压历史，按月分组
  loadGroups() {
    const bpHistory = (wx.getStorageSync('bpHistory') || [])
      .slice()
      .sort((a, b) => (a.date < b.date ? 1 : -1)) // 日期倒序，新的在前

    if (bpHistory.length === 0) {
      this.setData({ groups: [], isEmpty: true })
      return
    }

    // 按 YYYY-MM 分组
    const map = {}
    const order = []
    bpHistory.forEach(item => {
      const month = item.date.slice(0, 7)
      if (!map[month]) {
        map[month] = []
        order.push(month)
      }
      // 容错：收缩压(高压)应大于舒张压(低压)，旧数据若填反则展示时纠正
      let hi = item.systolic
      let lo = item.diastolic
      if (hi != null && lo != null && hi < lo) {
        const t = hi; hi = lo; lo = t
      }
      map[month].push({
        date: item.date,
        dayLabel: this.dayLabel(item.date),
        systolic: hi != null ? hi : '--',
        diastolic: lo != null ? lo : '--',
        level: this.bpLevel(hi, lo)
      })
    })

    // 组装分组数组，默认展开最近月（第一组）
    const groups = order.map((month, idx) => ({
      month,
      monthLabel: this.monthLabel(month),
      expanded: idx === 0,
      count: map[month].length,
      list: map[month]
    }))

    this.setData({ groups, isEmpty: false })
  },

  // 展开/收起某月
  toggleGroup(e) {
    const month = e.currentTarget.dataset.month
    const groups = this.data.groups.map(g => {
      if (g.month === month) g.expanded = !g.expanded
      return g
    })
    this.setData({ groups })
  },

  // 血压等级判断（用于状态标签颜色）
  bpLevel(sys, dia) {
    if (sys == null || dia == null) return 'normal'
    // 妊娠期参考：收缩压≥140 或 舒张压≥90 提示偏高
    if (sys >= 140 || dia >= 90) return 'high'
    // 偏低参考：收缩压<90 或 舒张压<60
    if (sys < 90 || dia < 60) return 'low'
    return 'normal'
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
