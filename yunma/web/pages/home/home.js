const app = getApp()
const { getNavBarInfo } = require('../../utils/navbar.js')
const weight = require('../../utils/weight.js')

Page({
  data: {
    statusBarHeight: 20,
    navBarHeight: 44,
    greetingText: '早上好',
    greetingSubText: '今天是美好的一天',
    gestationalWeek: 24,
    gestationalDay: 0,
    dueDate: '2026-03-15',
    passedDays: 168,
    remainingDays: 112,
    progressPercent: 60,
    weight: '',
    weightChange: '',
    fetalMovement: 12,
    fetalUnlocked: false,
    reminders: []
  },

  onLoad() {
    this.initNavBar()
    this.updateGreeting()
    this.calcPregnancy()
    this.loadReminders()
    this.loadWeight()
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 0, hidden: false })
    }
    this.updateGreeting()
    this.loadReminders()
    this.loadWeight()
  },

  updateGreeting() {
    const hour = new Date().getHours()
    let greetingText = '早上好'
    let greetingSubText = '今天是美好的一天'
    if (hour >= 12 && hour < 18) {
      greetingText = '中午好'
      greetingSubText = '午间记得好好休息'
    } else if (hour >= 18 || hour < 6) {
      greetingText = '晚上好'
      greetingSubText = '早点休息，养足精神'
    } else {
      greetingSubText = '新的一天也要元气满满'
    }
    this.setData({ greetingText, greetingSubText })
  },

  // 计算自定义导航栏高度（状态栏 + 胶囊按钮区）
  initNavBar() {
    this.setData(getNavBarInfo())
  },

  // 加载最近一次体重 + 较上次变化
  loadWeight() {
    const asc = weight.sortedAsc()
    if (asc.length === 0) {
      this.setData({ weight: '', weightChange: '' })
      return
    }
    const latest = asc[asc.length - 1]
    let change = ''
    if (asc.length > 1) {
      const prev = asc[asc.length - 2]
      const diff = +(parseFloat(latest.value) - parseFloat(prev.value)).toFixed(1)
      if (diff > 0) change = '↑' + diff + 'kg'
      else if (diff < 0) change = '↓' + Math.abs(diff) + 'kg'
      else change = '持平'
    }
    this.setData({ weight: latest.value, weightChange: change })
  },

  // 计算孕周与进度
  calcPregnancy() {
    const dueDate = app.globalData.dueDate || this.data.dueDate
    const totalDays = 280
    const due = new Date(dueDate)
    const today = new Date()
    let remaining = Math.ceil((due - today) / (1000 * 60 * 60 * 24))
    if (remaining < 0) remaining = 0
    if (remaining > totalDays) remaining = totalDays
    const passed = totalDays - remaining
    const week = Math.floor(passed / 7)
    const day = passed % 7
    const percent = Math.round((passed / totalDays) * 100)

    this.setData({
      dueDate,
      gestationalWeek: week,
      gestationalDay: day,
      passedDays: passed,
      remainingDays: remaining,
      progressPercent: percent,
      fetalUnlocked: week >= 28
    })
  },

  // 加载今日提醒：整合日历里今天的产检 + 自定义提醒
  loadReminders() {
    const today = this.formatDate(new Date())
    const list = []

    // 1. 今天的产检（来自 checkupPlan）
    const checkupPlan = wx.getStorageSync('checkupPlan') || []
    checkupPlan
      .filter(item => item.date === today)
      .forEach(item => {
        list.push({
          id: item.id,
          source: 'checkup',
          type: 'checkup',
          text: item.name,
          time: item.time || '全天',
          statusText: item.done ? '已完成' : '产检提醒',
          done: !!item.done
        })
      })

    // 2. 今天的自定义提醒（来自 reminders）
    const reminders = wx.getStorageSync('reminders') || []
    reminders
      .filter(r => r.date === today && !r.deleted)
      .forEach(r => {
        list.push({
          id: r.id,
          source: 'reminder',
          type: r.type,
          text: r.text,
          time: r.time || '全天',
          statusText: r.done ? '已完成' : this.getStatusText(r.type),
          done: !!r.done
        })
      })

    // 按时间排序（"全天"排最后）
    list.sort((a, b) => {
      const ta = a.time === '全天' ? '99:99' : a.time
      const tb = b.time === '全天' ? '99:99' : b.time
      return ta < tb ? -1 : ta > tb ? 1 : 0
    })

    this.setData({ reminders: list })
  },

  // 根据类型返回状态文案
  getStatusText(type) {
    const map = {
      medicine: '用药提醒',
      diet: '饮食提醒',
      exercise: '运动提醒',
      checkup: '产检提醒',
      custom: '待完成'
    }
    return map[type] || '待完成'
  },

  // 切换提醒完成状态
  toggleReminder(e) {
    const id = e.currentTarget.dataset.id
    const target = this.data.reminders.find(item => String(item.id) === String(id))
    if (!target) return
    const newDone = !target.done

    // 更新页面展示
    const reminders = this.data.reminders.map(item => {
      if (String(item.id) === String(id)) {
        item.done = newDone
        item.statusText = newDone ? '已完成' : this.getStatusText(item.type)
      }
      return item
    })
    this.setData({ reminders })

    // 按来源写回对应存储
    if (target.source === 'checkup') {
      const plan = (wx.getStorageSync('checkupPlan') || []).map(item => {
        if (item.id === id) {
          item.done = newDone
          item.updatedAt = Date.now()
        }
        return item
      })
      wx.setStorageSync('checkupPlan', plan)
    } else {
      const stored = (wx.getStorageSync('reminders') || []).map(item => {
        if (item.id === id) {
          item.done = newDone
          item.updatedAt = Date.now()
        }
        return item
      })
      wx.setStorageSync('reminders', stored)
    }
  },

  goToWeightRecord() {
    wx.navigateTo({ url: '/pages/health/weight' })
  },

  // 胎动格子点击：解锁则进健康页，未解锁给科普提示
  onFetalTap() {
    if (this.data.fetalUnlocked) {
      wx.switchTab({ url: '/pages/health/health' })
    } else {
      wx.showModal({
        title: '胎动计数还未开启',
        content: '孕28周起医生才建议每天数胎动。现在胎儿还小、胎动不规律，先不用着急，到28周会自动开启哦。',
        showCancel: false,
        confirmText: '知道了'
      })
    }
  },

  goToCalendar() {
    wx.switchTab({ url: '/pages/calendar/calendar' })
  },

  formatDate(date) {
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const d = String(date.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  }
})
