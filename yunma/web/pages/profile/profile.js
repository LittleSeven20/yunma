const app = getApp()
const { getNavBarInfo } = require('../../utils/navbar.js')
const store = require('../../utils/store.js')
const { RECOMMEND_URL } = require('../../utils/links.js')

Page({
  data: {
    statusBarHeight: 20,
    navBarHeight: 44,
    userInfo: {
      name: '小美妈妈',
      avatar: ''
    },
    dueDate: '',
    gestationalWeek: 0,
    gestationalDay: 0,
    // 编辑预产期弹窗
    showEdit: false,
    editMode: 'due',     // due 按预产期 | lmp 按末次月经
    editDate: '',
    syncing: false
  },

  onLoad() {
    this.setData(getNavBarInfo())
    this.setData({
      dueDate: app.globalData.dueDate,
      gestationalWeek: app.globalData.gestationalWeek,
      gestationalDay: app.globalData.gestationalDay
    })
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 4, hidden: false })
    }
    this.setData({
      dueDate: app.globalData.dueDate,
      gestationalWeek: app.globalData.gestationalWeek,
      gestationalDay: app.globalData.gestationalDay
    })
  },

  // ---------- 编辑预产期 ----------
  showEditDue() {
    const { dueDate } = store.getProfile()
    this.toggleTabBar(true)
    this.setData({
      showEdit: true,
      editMode: 'due',
      editDate: dueDate || ''
    })
  },

  hideEditDue() {
    this.setData({ showEdit: false })
    this.toggleTabBar(false)
  },

  switchEditMode(e) {
    const mode = e.currentTarget.dataset.mode
    if (mode === this.data.editMode) return
    // 切换录入方式时，把当前日期换算成对应口径的默认值
    const { dueDate, lmpDate } = store.getProfile()
    this.setData({
      editMode: mode,
      editDate: mode === 'due' ? (dueDate || '') : (lmpDate || '')
    })
  },

  onEditDateChange(e) {
    this.setData({ editDate: e.detail.value })
  },

  saveEditDue() {
    const { editMode, editDate } = this.data
    if (!editDate) {
      wx.showToast({ title: '请选择日期', icon: 'none' })
      return
    }

    // 复用 app 的保存逻辑：会重算孕周、重新生成产检计划并保留已完成状态
    const { dueDate } = app.savePregnancyDate(editMode === 'lmp' ? 'lmp' : 'due', editDate)

    this.setData({
      showEdit: false,
      dueDate,
      gestationalWeek: app.globalData.gestationalWeek,
      gestationalDay: app.globalData.gestationalDay
    })
    this.toggleTabBar(false)
    wx.showToast({ title: '已更新', icon: 'success' })
  },

  // ---------- 省钱神器 ----------
  goShop() {
    wx.navigateTo({ url: `/pages/shop/shop?url=${encodeURIComponent(RECOMMEND_URL)}` })
  },

  // ---------- 其他 ----------
  toggleTabBar(hidden) {
    const apply = () => {
      const tabBar = (typeof this.getTabBar === 'function') ? this.getTabBar() : null
      if (tabBar) {
        tabBar.setData({ hidden })
        return true
      }
      return false
    }
    // 立即尝试；若 tabBar 实例尚未就绪，下一帧重试一次
    if (!apply()) {
      setTimeout(apply, 50)
    }
  },

  preventMove() {}
})
