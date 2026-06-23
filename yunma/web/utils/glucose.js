// ============================================
// 血糖数据工具
// 存储结构：glucoseHistory = [{ id, date, meal, period, value, updatedAt }]
//   meal:   morning 早 | noon 中 | night 晚
//   period: fasting 空腹 | afterMeal1 餐后1h | afterMeal2 餐后2h
// 孕期控糖目标：
//   空腹      3.3 – 5.3 mmol/L（>5.3 偏高，<3.3 偏低）
//   餐后1小时  ≤7.8 mmol/L（>7.8 偏高）
//   餐后2小时  ≤6.7 mmol/L（>6.7 偏高）
// ============================================

function getHistory() {
  return (wx.getStorageSync('glucoseHistory') || [])
    .slice()
    .filter(g => g.value != null && g.value !== '')
}

function sortedAsc() {
  return getHistory().sort((a, b) => byTime(a) - byTime(b))
}

function sortedDesc() {
  return getHistory().sort((a, b) => byTime(b) - byTime(a))
}

// 排序键：日期 + 录入时间，保证同一天多条按录入先后排
function byTime(g) {
  return new Date(g.date).getTime() + (g.updatedAt ? g.updatedAt % 86400000 : 0)
}

const MEALS = [
  { key: 'morning', label: '早' },
  { key: 'noon', label: '中' },
  { key: 'night', label: '晚' }
]

const PERIODS = [
  { key: 'fasting', label: '空腹' },
  { key: 'afterMeal1', label: '餐后1h' },
  { key: 'afterMeal2', label: '餐后2h' }
]

function mealLabel(meal) {
  const m = MEALS.find(x => x.key === meal)
  return m ? m.label : ''
}

function periodLabel(period) {
  const p = PERIODS.find(x => x.key === period)
  return p ? p.label : '空腹'
}

// 组合标签，如「早·餐后2h」
function fullLabel(meal, period) {
  const ml = mealLabel(meal)
  return ml ? `${ml}·${periodLabel(period)}` : periodLabel(period)
}

// 血糖等级判定：normal | high | low（只看时点）
function level(value, period) {
  const v = parseFloat(value)
  if (isNaN(v)) return 'normal'
  if (v < 3.3) return 'low'
  if (period === 'fasting') {
    return v > 5.3 ? 'high' : 'normal'
  } else if (period === 'afterMeal1') {
    return v > 7.8 ? 'high' : 'normal'
  } else {
    return v > 6.7 ? 'high' : 'normal'
  }
}

function levelText(lv) {
  return lv === 'high' ? '偏高' : lv === 'low' ? '偏低' : '正常'
}

// 写入一条（一天可记多次，用唯一 id 区分）
function addRecord(date, meal, period, value) {
  const list = wx.getStorageSync('glucoseHistory') || []
  list.push({ id: Date.now(), date, meal, period, value, updatedAt: Date.now() })
  wx.setStorageSync('glucoseHistory', list)
}

// 删除一条
function removeRecord(id) {
  const list = (wx.getStorageSync('glucoseHistory') || []).filter(g => g.id !== id)
  wx.setStorageSync('glucoseHistory', list)
}

// 最新一条
function latest() {
  const desc = sortedDesc()
  return desc.length ? desc[0] : null
}

module.exports = {
  MEALS,
  PERIODS,
  getHistory,
  sortedAsc,
  sortedDesc,
  mealLabel,
  periodLabel,
  fullLabel,
  level,
  levelText,
  addRecord,
  removeRecord,
  latest
}
