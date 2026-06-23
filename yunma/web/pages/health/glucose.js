const { getNavBarInfo } = require('../../utils/navbar.js')
const glucose = require('../../utils/glucose.js')

Page({
  data: {
    statusBarHeight: 20,
    navBarHeight: 44,
    groups: [],
    isEmpty: false,
    periods: glucose.PERIODS,
    meals: glucose.MEALS,
    // 添加弹窗
    showAdd: false,
    today: '',
    addDate: '',
    addMeal: 'morning',
    addPeriod: 'fasting',
    addValue: ''
  },

  onLoad() {
    this.setData(getNavBarInfo())
    this.setData({ today: this.formatDate(new Date()) })
    this.loadGroups()
  },

  onShow() {
    this.loadGroups()
  },

  loadGroups() {
    const list = glucose.sortedDesc()
    if (list.length === 0) {
      this.setData({ groups: [], isEmpty: true })
      return
    }

    const map = {}
    const order = []
    list.forEach(item => {
      const month = item.date.slice(0, 7)
      if (!map[month]) { map[month] = []; order.push(month) }
      const lv = glucose.level(item.value, item.period)
      map[month].push({
        id: item.id,
        date: item.date,
        dayLabel: this.dayLabel(item.date),
        periodText: glucose.fullLabel(item.meal, item.period),
        value: item.value,
        level: lv,
        levelText: glucose.levelText(lv)
      })
    })

    const groups = order.map((month, idx) => ({
      month,
      monthLabel: this.monthLabel(month),
      expanded: idx === 0,
      count: map[month].length,
      list: map[month]
    }))

    this.setData({ groups, isEmpty: false })
  },

  toggleGroup(e) {
    const month = e.currentTarget.dataset.month
    const groups = this.data.groups.map(g => {
      if (g.month === month) g.expanded = !g.expanded
      return g
    })
    this.setData({ groups })
  },

  // ---------- 添加记录 ----------
  showAddPanel() {
    this.setData({
      showAdd: true,
      addDate: this.formatDate(new Date()),
      addMeal: 'morning',
      addPeriod: 'fasting',
      addValue: ''
    })
  },

  hideAddPanel() {
    this.setData({ showAdd: false })
  },

  onAddDateChange(e) {
    this.setData({ addDate: e.detail.value })
  },

  selectAddMeal(e) {
    this.setData({ addMeal: e.currentTarget.dataset.meal })
  },

  selectAddPeriod(e) {
    this.setData({ addPeriod: e.currentTarget.dataset.period })
  },

  onAddValueInput(e) {
    this.setData({ addValue: e.detail.value })
  },

  saveAdd() {
    const { addDate, addMeal, addPeriod, addValue } = this.data
    if (!addDate) { wx.showToast({ title: '请选择日期', icon: 'none' }); return }
    if (!addValue || parseFloat(addValue) <= 0) {
      wx.showToast({ title: '请输入血糖值', icon: 'none' })
      return
    }
    glucose.addRecord(addDate, addMeal, addPeriod, addValue)
    this.setData({ showAdd: false })
    this.loadGroups()
    wx.showToast({ title: '已添加', icon: 'success' })
  },

  // 长按删除
  deleteRecord(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '删除记录',
      content: '确定删除这条血糖记录吗？',
      success: (res) => {
        if (res.confirm) {
          glucose.removeRecord(id)
          this.loadGroups()
        }
      }
    })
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

  preventMove() {},

  goBack() {
    wx.navigateBack()
  }
})
