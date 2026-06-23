// ============================================
// 胎动数据工具：基于时间戳记录，支持今日计数 / 时段分布 / 按天趋势
// 存储结构：fetalLogs = [{ ts: 毫秒时间戳, date: 'YYYY-MM-DD' }]
// ============================================

const STORAGE_KEY = 'fetalLogs'

function formatDate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function getLogs() {
  return wx.getStorageSync(STORAGE_KEY) || []
}

// 记录一次胎动，返回当天最新次数
function addFetalLog() {
  const now = new Date()
  const logs = getLogs()
  logs.push({ ts: now.getTime(), date: formatDate(now) })
  wx.setStorageSync(STORAGE_KEY, logs)
  return countByDate(formatDate(now))
}

// 某天的次数
function countByDate(dateStr) {
  return getLogs().filter(l => l.date === dateStr).length
}

// 今日次数
function todayCount() {
  return countByDate(formatDate(new Date()))
}

// 今日时段分布：返回 [{ label, hourRange, count }]
// 分早(6-12)/午(12-18)/晚(18-24)/夜(0-6)四段
function todaySegments() {
  const today = formatDate(new Date())
  const logs = getLogs().filter(l => l.date === today)
  const seg = { dawn: 0, morning: 0, afternoon: 0, night: 0 }
  logs.forEach(l => {
    const h = new Date(l.ts).getHours()
    if (h >= 6 && h < 12) seg.morning++
    else if (h >= 12 && h < 18) seg.afternoon++
    else if (h >= 18 && h < 24) seg.night++
    else seg.dawn++
  })
  return [
    { label: '上午', hourRange: '06–12', count: seg.morning },
    { label: '下午', hourRange: '12–18', count: seg.afternoon },
    { label: '晚上', hourRange: '18–24', count: seg.night },
    { label: '凌晨', hourRange: '00–06', count: seg.dawn }
  ]
}

// 最近 n 天趋势：返回 [{ date, label, count }]（从早到晚）
function recentTrend(days = 7) {
  const logs = getLogs()
  const result = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const dateStr = formatDate(d)
    const count = logs.filter(l => l.date === dateStr).length
    result.push({ date: dateStr, label: dateStr.slice(5), count })
  }
  return result
}

// 按天历史（倒序），返回 [{ date, count }]
function dailyHistory() {
  const logs = getLogs()
  const map = {}
  logs.forEach(l => { map[l.date] = (map[l.date] || 0) + 1 })
  return Object.keys(map)
    .sort((a, b) => (a < b ? 1 : -1))
    .map(date => ({ date, count: map[date] }))
}

// 补录某天的胎动总数：覆盖该天已有记录，生成 count 条均匀分布的时间戳
function setDayCount(dateStr, count) {
  const logs = getLogs().filter(l => l.date !== dateStr)
  const n = Math.max(0, parseInt(count) || 0)
  // 均匀分布在 08:00–22:00 之间，便于时段分布展示
  for (let i = 0; i < n; i++) {
    const d = new Date(dateStr + 'T00:00:00')
    const minutesSpan = 14 * 60 // 08:00 到 22:00 共 14 小时
    const offset = Math.floor((minutesSpan / Math.max(1, n)) * i)
    d.setHours(8, offset, 0, 0)
    logs.push({ ts: d.getTime(), date: dateStr })
  }
  wx.setStorageSync(STORAGE_KEY, logs)
  return n
}

module.exports = {
  formatDate,
  addFetalLog,
  setDayCount,
  countByDate,
  todayCount,
  todaySegments,
  recentTrend,
  dailyHistory
}
