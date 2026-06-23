// ============================================
// 数据层：全部走本地存储
// ============================================

// ---------- 本地缓存读写 ----------
function getLocal(key, def) {
  const v = wx.getStorageSync(key)
  return v === '' || v === undefined || v === null ? def : v
}
function setLocal(key, value) {
  wx.setStorageSync(key, value)
}

// ============================================
// 业务数据接口（全部走本地，零网络依赖）
// ============================================

// ---------- 孕期基准 ----------
function getProfile() {
  return {
    dueDate: getLocal('dueDate', ''),
    lmpDate: getLocal('lmpDate', ''),
    profileUpdatedAt: getLocal('profileUpdatedAt', 0)
  }
}

function saveProfile({ dueDate, lmpDate }) {
  setLocal('dueDate', dueDate)
  setLocal('lmpDate', lmpDate)
  setLocal('profileUpdatedAt', Date.now())
}

// ---------- 产检计划 ----------
function getCheckupPlan() {
  return getLocal('checkupPlan', [])
}

function saveCheckupPlan(plan) {
  setLocal('checkupPlan', plan)
}

function setCheckupDone(id, done) {
  const plan = getCheckupPlan().map(item => {
    if (item.id === id) {
      item.done = done
      item.updatedAt = Date.now()
    }
    return item
  })
  setLocal('checkupPlan', plan)
  return plan
}

// ---------- 自定义提醒 ----------
function getReminders() {
  return getLocal('reminders', [])
}

function addReminder(reminder) {
  const reminders = getReminders()
  reminders.push({ ...reminder, updatedAt: Date.now() })
  setLocal('reminders', reminders)
  return reminders
}

function updateReminder(id, patch) {
  const reminders = getReminders().map(r =>
    r.id === id ? { ...r, ...patch, updatedAt: Date.now() } : r
  )
  setLocal('reminders', reminders)
  return reminders
}

function deleteReminder(id) {
  // 软删除：标记 deleted，保留记录便于展示层过滤
  const reminders = getReminders().map(r =>
    r.id === id ? { ...r, deleted: true, updatedAt: Date.now() } : r
  )
  setLocal('reminders', reminders)
  return reminders.filter(r => !r.deleted)
}

// ---------- 健康记录 ----------
function getHealthData() {
  return getLocal('healthData', {})
}

function getHealthLogs() {
  return getLocal('healthLogs', [])
}

function saveHealthLog(kind, value) {
  const logs = getHealthLogs()
  const log = { id: Date.now(), kind, value, recordedAt: Date.now(), updatedAt: Date.now() }
  logs.push(log)
  setLocal('healthLogs', logs)
  return log
}

module.exports = {
  // 孕期基准
  getProfile, saveProfile,
  // 产检
  getCheckupPlan, saveCheckupPlan, setCheckupDone,
  // 提醒
  getReminders, addReminder, updateReminder, deleteReminder,
  // 健康
  getHealthData, getHealthLogs, saveHealthLog,
}
