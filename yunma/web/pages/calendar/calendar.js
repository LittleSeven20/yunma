const { getNavBarInfo } = require('../../utils/navbar.js')
const app = getApp()

Page({
  data: {
    statusBarHeight: 20,
    navBarHeight: 44,
    year: 2025,
    month: 12,
    weekDays: ['日', '一', '二', '三', '四', '五', '六'],
    days: [],
    selectedDate: '',
    events: [],
    // 产检日日期数组（由产检计划生成，浅黄标记）
    checkupDates: [],
    // 完整产检计划
    checkupPlan: [],
    showModal: false,
    reminderForm: {
      type: 'medicine',
      text: '',
      date: '',
      time: '',
      repeat: 'once'
    },
    // 修改时间/日期弹窗
    showTimeModal: false,
    editingEvent: null,   // { id, source, name }
    editingTime: '',
    editingDate: ''
  },

  onLoad() {
    this.setData(getNavBarInfo())
    // 默认展示当前月
    const now = new Date()
    this.setData({ year: now.getFullYear(), month: now.getMonth() + 1 })
    this.loadCheckupPlan()
    this.generateCalendar()
    this.loadUpcomingEvents()
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 2, hidden: false })
    }
    this.loadCheckupPlan()
    this.generateCalendar()
    if (this.data.selectedDate) {
      this.loadDayEvents(this.data.selectedDate)
    } else {
      this.loadUpcomingEvents()
    }
  },

  // 读取自动生成的产检计划
  loadCheckupPlan() {
    const checkupPlan = wx.getStorageSync('checkupPlan') || []
    const checkupDates = checkupPlan.map(item => item.date)
    this.setData({ checkupPlan, checkupDates })
  },

  // 生成日历数据
  generateCalendar() {
    const { year, month, checkupDates } = this.data
    const firstDay = new Date(year, month - 1, 1).getDay()
    const daysInMonth = new Date(year, month, 0).getDate()
    const todayStr = this.formatDate(new Date())

    const reminders = wx.getStorageSync('reminders') || []
    const days = []

    // 上月补位
    const prevMonthDays = new Date(year, month - 1, 0).getDate()
    for (let i = firstDay - 1; i >= 0; i--) {
      days.push({ day: prevMonthDays - i, date: '', currentMonth: false, isToday: false, isSelected: false, hasEvent: false })
    }

    // 当月日期
    for (let i = 1; i <= daysInMonth; i++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(i).padStart(2, '0')}`
      const hasReminder = reminders.some(r => r.date === dateStr)
      const isCheckup = checkupDates.indexOf(dateStr) > -1
      days.push({
        day: i,
        date: dateStr,
        currentMonth: true,
        isToday: dateStr === todayStr,
        isSelected: dateStr === this.data.selectedDate,
        hasEvent: hasReminder || isCheckup
      })
    }

    // 下月补位
    const remaining = (7 - (days.length % 7)) % 7
    for (let i = 1; i <= remaining; i++) {
      days.push({ day: i, date: '', currentMonth: false, isToday: false, isSelected: false, hasEvent: false })
    }

    this.setData({ days })
  },

  prevMonth() {
    let { year, month } = this.data
    month--
    if (month < 1) { month = 12; year-- }
    this.setData({ year, month, selectedDate: '' })
    this.generateCalendar()
    this.loadUpcomingEvents()
  },

  nextMonth() {
    let { year, month } = this.data
    month++
    if (month > 12) { month = 1; year++ }
    this.setData({ year, month, selectedDate: '' })
    this.generateCalendar()
    this.loadUpcomingEvents()
  },

  // 选择日期
  selectDay(e) {
    const date = e.currentTarget.dataset.date
    if (!date) return
    this.setData({ selectedDate: date })
    this.generateCalendar()
    this.loadDayEvents(date)
  },

  // 加载"即将到来"的产检安排（仅显示从今天起两周内的产检）
  loadUpcomingEvents() {
    const today = new Date()
    const todayStr = this.formatDate(today)
    // 两周后的日期（含当天，共14天窗口）
    const twoWeeksLater = new Date(today)
    twoWeeksLater.setDate(twoWeeksLater.getDate() + 14)
    const limitStr = this.formatDate(twoWeeksLater)

    const upcoming = this.data.checkupPlan
      .filter(item => item.date >= todayStr && item.date <= limitStr)
      .map(item => this.toEventCard(item))

    this.setData({ events: upcoming, selectedDate: '' })
  },

  // 加载某天的事件（产检 + 自定义提醒）
  loadDayEvents(date) {
    const weekMap = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    const d = new Date(date)

    // 当天产检
    const checkups = this.data.checkupPlan
      .filter(item => item.date === date)
      .map(item => this.toEventCard(item))

    // 当天自定义提醒
    const reminders = wx.getStorageSync('reminders') || []
    const customs = reminders
      .filter(r => r.date === date && !r.deleted)
      .map(r => ({
        id: r.id,
        source: 'reminder',
        date: r.date || '',
        time: r.time || '',
        day: String(d.getDate()).padStart(2, '0'),
        weekday: weekMap[d.getDay()],
        name: r.text,
        status: r.done ? '已完成' : '待提醒',
        desc: `${r.time || '未设时间'} · ${this.getTypeLabel(r.type)}`,
        tip: ''
      }))

    this.setData({ events: checkups.concat(customs) })
  },

  // 把产检计划项转成事件卡片结构
  toEventCard(item) {
    const weekMap = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    const d = new Date(item.date)
    // 描述：孕周 + 必查项目摘要
    const itemsText = item.items && item.items.length ? item.items.slice(0, 2).join('、') : ''
    const timeText = item.time ? item.time + ' · ' : ''
    return {
      id: item.id,
      source: 'checkup',
      date: item.date || '',
      time: item.time || '',
      day: String(d.getDate()).padStart(2, '0'),
      weekday: weekMap[d.getDay()],
      name: item.name,
      status: item.done ? '已完成' : '待检查',
      desc: `${timeText}孕${item.weekLabel} · ${itemsText}`,
      tip: item.notes || ''
    }
  },

  getTypeLabel(type) {
    const labels = {
      medicine: '用药提醒',
      diet: '饮食提醒',
      exercise: '运动提醒',
      checkup: '产检提醒',
      custom: '自定义提醒'
    }
    return labels[type] || '提醒'
  },

  // ---------- 修改日期/时间 ----------
  // 点击当日安排的某条 → 弹出日期+时间选择
  editEventTime(e) {
    const { id, source } = e.currentTarget.dataset
    const event = this.data.events.find(ev => String(ev.id) === String(id) && ev.source === source)
    if (!event) return

    this.setData({
      showTimeModal: true,
      editingEvent: { id: event.id, source: event.source, name: event.name },
      editingDate: event.date || '',
      editingTime: event.time || ''
    })
    this.toggleTabBar(true)
  },

  hideTimeModal() {
    this.setData({ showTimeModal: false, editingEvent: null })
    this.toggleTabBar(false)
  },

  onEditDateChange(e) {
    this.setData({ editingDate: e.detail.value })
  },

  onEditTimeChange(e) {
    this.setData({ editingTime: e.detail.value })
  },

  saveEventTime() {
    const { editingEvent, editingDate, editingTime } = this.data
    if (!editingEvent) return
    if (!editingDate) {
      wx.showToast({ title: '请选择日期', icon: 'none' })
      return
    }
    if (!editingTime) {
      wx.showToast({ title: '请选择时间', icon: 'none' })
      return
    }

    if (editingEvent.source === 'checkup') {
      // 写回产检计划
      const plan = this.data.checkupPlan.map(item => {
        if (item.id === editingEvent.id) {
          item.date = editingDate
          item.time = editingTime
          item.updatedAt = Date.now()
        }
        return item
      })
      wx.setStorageSync('checkupPlan', plan)
      const checkupDates = plan.map(p => p.date)
      this.setData({ checkupPlan: plan, checkupDates })
    } else {
      // 写回自定义提醒
      const reminders = (wx.getStorageSync('reminders') || []).map(r => {
        if (r.id === editingEvent.id) {
          r.date = editingDate
          r.time = editingTime
          r.updatedAt = Date.now()
        }
        return r
      })
      wx.setStorageSync('reminders', reminders)
    }

    this.setData({ showTimeModal: false, editingEvent: null })
    this.toggleTabBar(false)

    // 日期可能变了，重新渲染日历标记与列表
    this.generateCalendar()
    if (this.data.selectedDate) {
      // 若改到了别的日期，当前选中日可能已不含该事件，重新加载即可
      this.loadDayEvents(this.data.selectedDate)
    } else {
      this.loadUpcomingEvents()
    }
    wx.showToast({ title: '已更新', icon: 'success' })
  },

  showAddReminder() {
    const date = this.data.selectedDate || this.formatDate(new Date())
    this.setData({ showModal: true, 'reminderForm.date': date })
    this.toggleTabBar(true)
  },

  hideAddReminder() {
    this.setData({ showModal: false })
    this.toggleTabBar(false)
  },

  // 控制 tabBar 显隐（自定义 tabBar 在原生层，需主动隐藏才能被弹窗覆盖）
  toggleTabBar(hidden) {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ hidden })
    }
  },

  selectType(e) {
    this.setData({ 'reminderForm.type': e.currentTarget.dataset.type })
  },

  selectRepeat(e) {
    this.setData({ 'reminderForm.repeat': e.currentTarget.dataset.repeat })
  },

  onReminderTextInput(e) {
    this.setData({ 'reminderForm.text': e.detail.value })
  },

  onDateChange(e) {
    this.setData({ 'reminderForm.date': e.detail.value })
  },

  onTimeChange(e) {
    this.setData({ 'reminderForm.time': e.detail.value })
  },

  saveReminder() {
    const { type, text, date, time, repeat } = this.data.reminderForm

    if (!text) { wx.showToast({ title: '请输入提醒内容', icon: 'none' }); return }
    if (!date) { wx.showToast({ title: '请选择日期', icon: 'none' }); return }
    if (!time) { wx.showToast({ title: '请选择时间', icon: 'none' }); return }

    const reminders = wx.getStorageSync('reminders') || []
    reminders.push({ id: Date.now(), type, text, date, time, repeat, done: false })
    wx.setStorageSync('reminders', reminders)

    this.setData({
      showModal: false,
      reminderForm: { type: 'medicine', text: '', date: '', time: '', repeat: 'once' }
    })
    this.toggleTabBar(false)

    this.generateCalendar()
    if (this.data.selectedDate) {
      this.loadDayEvents(this.data.selectedDate)
    }
    wx.showToast({ title: '添加成功', icon: 'success' })
  },

  preventMove() {},

  formatDate(date) {
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const d = String(date.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  }
})
