const { getNavBarInfo } = require('../../utils/navbar.js')

Page({
  data: {
    statusBarHeight: 20,
    navBarHeight: 44,
    // 工具宫格
    tools: [
      { key: 'due', icon: '📅', name: '预产期计算', desc: '按末次月经推算' },
      { key: 'bmi', icon: '⚖️', name: '孕期增重参考', desc: '按孕前BMI建议' },
      { key: 'weight', icon: '📈', name: '体重达标查询', desc: '按孕周看区间' },
      { key: 'maternity', icon: '🏖️', name: '产假计算', desc: '推算产假天数' },
      { key: 'allowance', icon: '💰', name: '生育津贴', desc: '估算津贴金额' },
      { key: 'fetal', icon: '👶', name: '胎动计数', desc: '记录每日胎动' },
      { key: 'glucose', icon: '🩸', name: '血糖记录', desc: '控糖打卡' },
      { key: 'checkup', icon: '🏥', name: '产检助手', desc: '产检日历安排' }
    ],

    // ---- 预产期计算器弹窗 ----
    showDue: false,
    today: '',
    lmpDate: '',
    dueResult: null,   // { dueDate, week, day }

    // ---- 孕期增重参考弹窗 ----
    showBmi: false,
    heightVal: '',
    weightVal: '',
    bmiResult: null,    // { bmi, category, range }

    // ---- 体重达标查询弹窗 ----
    showWeight: false,
    wkWeek: '',
    wkPreWeight: '',
    wkHeight: '',
    weightCheckResult: null,  // { range, status }

    // ---- 产假计算器弹窗 ----
    showMaternity: false,
    matStartDate: '',
    matExtraDays: '60',       // 奖励假天数（默认按部分地区60天）
    matResult: null,          // { totalDays, endDate }

    // ---- 生育津贴计算器弹窗 ----
    showAllowance: false,
    salaryVal: '',
    allowanceDays: '158',     // 产假总天数
    allowanceResult: null     // { amount, daily }
  },

  onLoad() {
    this.setData(getNavBarInfo())
    this.setData({ today: this.formatDate(new Date()) })
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 3, hidden: false })
    }
  },

  // 宫格点击分发
  onToolTap(e) {
    const key = e.currentTarget.dataset.key
    switch (key) {
      case 'due': this.openDue(); break
      case 'bmi': this.openBmi(); break
      case 'weight': this.openWeight(); break
      case 'maternity': this.openMaternity(); break
      case 'allowance': this.openAllowance(); break
      case 'fetal': wx.navigateTo({ url: '/pages/health/fetal' }); break
      case 'glucose': wx.navigateTo({ url: '/pages/health/glucose' }); break
      case 'checkup': wx.switchTab({ url: '/pages/calendar/calendar' }); break
    }
  },

  // ---------- 预产期计算器 ----------
  openDue() {
    this.setData({ showDue: true, lmpDate: '', dueResult: null })
    this.toggleTabBar(true)
  },
  closeDue() {
    this.setData({ showDue: false })
    this.toggleTabBar(false)
  },
  onLmpChange(e) {
    this.setData({ lmpDate: e.detail.value })
  },
  calcDue() {
    const { lmpDate } = this.data
    if (!lmpDate) { wx.showToast({ title: '请选择末次月经', icon: 'none' }); return }
    const lmp = new Date(lmpDate)
    // 预产期 = 末次月经 + 280 天
    const due = new Date(lmp)
    due.setDate(due.getDate() + 280)
    // 当前孕周
    const today = new Date()
    let passed = Math.floor((today - lmp) / 86400000)
    if (passed < 0) passed = 0
    if (passed > 280) passed = 280
    this.setData({
      dueResult: {
        dueDate: this.formatDate(due),
        week: Math.floor(passed / 7),
        day: passed % 7
      }
    })
  },

  // ---------- 孕期增重参考 ----------
  openBmi() {
    this.setData({ showBmi: true, heightVal: '', weightVal: '', bmiResult: null })
    this.toggleTabBar(true)
  },
  closeBmi() {
    this.setData({ showBmi: false })
    this.toggleTabBar(false)
  },
  onHeightInput(e) { this.setData({ heightVal: e.detail.value }) },
  onWeightInput(e) { this.setData({ weightVal: e.detail.value }) },
  calcBmi() {
    const h = parseFloat(this.data.heightVal)
    const w = parseFloat(this.data.weightVal)
    if (!h || !w) { wx.showToast({ title: '请输入身高体重', icon: 'none' }); return }
    const bmi = w / Math.pow(h / 100, 2)
    let category, range
    // 依据孕前BMI的单胎妊娠推荐增重范围（IOM参考）
    if (bmi < 18.5) { category = '偏瘦'; range = '12.5 ~ 18 kg' }
    else if (bmi < 24) { category = '正常'; range = '11.5 ~ 16 kg' }
    else if (bmi < 28) { category = '超重'; range = '7 ~ 11.5 kg' }
    else { category = '肥胖'; range = '5 ~ 9 kg' }
    this.setData({ bmiResult: { bmi: bmi.toFixed(1), category, range } })
  },

  // ---------- 体重达标查询 ----------
  openWeight() {
    this.setData({ showWeight: true, wkWeek: '', wkPreWeight: '', wkHeight: '', weightCheckResult: null })
    this.toggleTabBar(true)
  },
  closeWeight() {
    this.setData({ showWeight: false })
    this.toggleTabBar(false)
  },
  onWkWeekInput(e) { this.setData({ wkWeek: e.detail.value }) },
  onWkPreWeightInput(e) { this.setData({ wkPreWeight: e.detail.value }) },
  onWkHeightInput(e) { this.setData({ wkHeight: e.detail.value }) },
  calcWeightCheck() {
    const week = parseInt(this.data.wkWeek)
    const pre = parseFloat(this.data.wkPreWeight)
    const h = parseFloat(this.data.wkHeight)
    if (!week || !pre || !h) { wx.showToast({ title: '请完整填写', icon: 'none' }); return }

    // 按孕前BMI确定每周推荐增重（孕13周后），孕早期总增约0.5~2kg
    const bmi = pre / Math.pow(h / 100, 2)
    let weeklyLow, weeklyHigh, earlyGain
    if (bmi < 18.5) { weeklyLow = 0.44; weeklyHigh = 0.58; earlyGain = 2 }
    else if (bmi < 24) { weeklyLow = 0.35; weeklyHigh = 0.50; earlyGain = 2 }
    else if (bmi < 28) { weeklyLow = 0.23; weeklyHigh = 0.33; earlyGain = 1 }
    else { weeklyLow = 0.17; weeklyHigh = 0.27; earlyGain = 0.5 }

    // 推荐当前累计增重区间
    let low, high
    if (week <= 13) {
      low = 0
      high = earlyGain
    } else {
      const wkAfter = week - 13
      low = earlyGain + weeklyLow * wkAfter
      high = earlyGain + weeklyHigh * wkAfter
    }
    const lowW = (pre + low).toFixed(1)
    const highW = (pre + high).toFixed(1)

    this.setData({
      weightCheckResult: {
        range: `${lowW} ~ ${highW} kg`,
        gain: `+${low.toFixed(1)} ~ +${high.toFixed(1)} kg`
      }
    })
  },

  // ---------- 产假计算器 ----------
  openMaternity() {
    this.setData({ showMaternity: true, matStartDate: this.data.today, matExtraDays: '60', matResult: null })
    this.toggleTabBar(true)
  },
  closeMaternity() {
    this.setData({ showMaternity: false })
    this.toggleTabBar(false)
  },
  onMatStartChange(e) { this.setData({ matStartDate: e.detail.value }) },
  onMatExtraInput(e) { this.setData({ matExtraDays: e.detail.value }) },
  calcMaternity() {
    const { matStartDate } = this.data
    if (!matStartDate) { wx.showToast({ title: '请选择休假开始日', icon: 'none' }); return }
    const extra = parseInt(this.data.matExtraDays) || 0
    const base = 98 // 国家基础产假
    const total = base + extra
    const start = new Date(matStartDate)
    const end = new Date(start)
    end.setDate(end.getDate() + total - 1) // 含开始当天
    this.setData({
      matResult: {
        totalDays: total,
        base,
        extra,
        endDate: this.formatDate(end)
      }
    })
  },

  // ---------- 生育津贴计算器 ----------
  openAllowance() {
    this.setData({ showAllowance: true, salaryVal: '', allowanceDays: '158', allowanceResult: null })
    this.toggleTabBar(true)
  },
  closeAllowance() {
    this.setData({ showAllowance: false })
    this.toggleTabBar(false)
  },
  onSalaryInput(e) { this.setData({ salaryVal: e.detail.value }) },
  onAllowanceDaysInput(e) { this.setData({ allowanceDays: e.detail.value }) },
  calcAllowance() {
    const salary = parseFloat(this.data.salaryVal)
    const days = parseInt(this.data.allowanceDays)
    if (!salary || !days) { wx.showToast({ title: '请完整填写', icon: 'none' }); return }
    // 生育津贴 = 单位上年度月平均工资 ÷ 30 × 产假天数
    const daily = salary / 30
    const amount = daily * days
    this.setData({
      allowanceResult: {
        daily: daily.toFixed(1),
        amount: amount.toFixed(0)
      }
    })
  },

  // ---------- 通用 ----------
  toggleTabBar(hidden) {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ hidden })
    }
  },

  formatDate(date) {
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const d = String(date.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  },

  preventMove() {}
})
