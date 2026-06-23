// ============================================
// 体重数据工具
// 存储结构：weightHistory = [{ date: 'YYYY-MM-DD', value: '62.5', updatedAt }]
// ============================================

function getHistory() {
  return (wx.getStorageSync('weightHistory') || [])
    .slice()
    .filter(w => w.value != null && w.value !== '')
}

// 按日期升序
function sortedAsc() {
  return getHistory().sort((a, b) => (a.date < b.date ? -1 : 1))
}

// 按日期降序（新的在前）
function sortedDesc() {
  return getHistory().sort((a, b) => (a.date < b.date ? 1 : -1))
}

// 生成表格行（降序，含相对前一次的变化）
// 返回 [{ date, value, change, trend: 'up'|'down'|'flat' }]
function buildRows() {
  const asc = sortedAsc()
  const rows = asc.map((item, i) => {
    const prev = asc[i - 1]
    let change = '—'
    let trend = 'flat'
    if (prev) {
      const diff = +(parseFloat(item.value) - parseFloat(prev.value)).toFixed(1)
      if (diff > 0) { trend = 'up'; change = '+' + diff + 'kg' }
      else if (diff < 0) { trend = 'down'; change = diff + 'kg' }
      else { trend = 'flat'; change = '持平' }
    }
    return { date: item.date, value: item.value, change, trend }
  })
  return rows.reverse() // 新的在前
}

// 按时间范围筛选（升序）
// range: 'week7' 最近7周 | 'month' 最近1月 | 'all' 整个孕期
function byRange(range) {
  const asc = sortedAsc()
  if (range === 'all' || asc.length === 0) return asc

  const days = range === 'month' ? 30 : 49 // 7周 = 49天
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - days)
  const cutoffStr = formatDate(cutoff)
  return asc.filter(item => item.date >= cutoffStr)
}

// 生成折线图 SVG 字符串（直接用于 image 的 data URI）
function buildChartSvg(range, W, H) {
  const list = byRange(range)
  const pad = { top: 40, bottom: 36, left: 64, right: 24 }
  const plotW = W - pad.left - pad.right
  const plotH = H - pad.top - pad.bottom

  if (list.length === 0) {
    return { empty: true, svg: '' }
  }

  const values = list.map(i => parseFloat(i.value))
  let min = Math.min(...values)
  let max = Math.max(...values)
  if (max - min < 2) { min -= 1; max += 1 }
  else { min -= 0.5; max += 0.5 }
  const span = max - min || 1

  const n = list.length
  const xStep = n > 1 ? plotW / (n - 1) : 0

  const dots = list.map((item, i) => {
    const x = pad.left + (n > 1 ? xStep * i : plotW / 2)
    const y = pad.top + (1 - (parseFloat(item.value) - min) / span) * plotH
    return { x: round(x), y: round(y), value: item.value, date: item.date }
  })

  // 网格线 + Y 轴标签（3 条）
  let grid = ''
  let yAxis = ''
  for (let t = 0; t <= 1; t += 0.5) {
    const v = (min + span * t).toFixed(1)
    const y = round(pad.top + (1 - t) * plotH)
    grid += `<line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="#F0EDE9" stroke-width="1"/>`
    yAxis += `<text x="${pad.left - 12}" y="${y + 5}" font-size="20" fill="#A8A29E" text-anchor="end">${v}</text>`
  }

  // 折线
  const points = dots.map(d => `${d.x},${d.y}`).join(' ')
  const polyline = `<polyline points="${points}" fill="none" stroke="#F97316" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`

  // 数据点
  let circles = ''
  dots.forEach(d => {
    circles += `<circle cx="${d.x}" cy="${d.y}" r="6" fill="#FFFFFF" stroke="#F97316" stroke-width="3"/>`
  })

  // 数据点上方标注体重数值
  // 点少时全部标注；点多时只标注首、尾、最高、最低，避免拥挤
  let valueLabels = ''
  let labelIdxSet = {}
  if (n <= 10) {
    dots.forEach((d, i) => { labelIdxSet[i] = true })
  } else {
    let maxI = 0, minI = 0
    values.forEach((v, i) => {
      if (v > values[maxI]) maxI = i
      if (v < values[minI]) minI = i
    })
    labelIdxSet[0] = true
    labelIdxSet[n - 1] = true
    labelIdxSet[maxI] = true
    labelIdxSet[minI] = true
  }
  dots.forEach((d, i) => {
    if (!labelIdxSet[i]) return
    // 数值放点上方；靠近顶部时改放下方避免出界
    const above = d.y > pad.top + 24
    const ty = above ? d.y - 16 : d.y + 30
    valueLabels += `<text x="${d.x}" y="${ty}" font-size="22" font-weight="bold" fill="#F97316" text-anchor="middle">${d.value}</text>`
  })

  // X 轴标签（最多 5 个）
  let xAxis = ''
  const labelCount = Math.min(n, 5)
  for (let i = 0; i < labelCount; i++) {
    const idx = labelCount === 1 ? 0 : Math.round((n - 1) * i / (labelCount - 1))
    const d = dots[idx]
    xAxis += `<text x="${d.x}" y="${H - 10}" font-size="20" fill="#A8A29E" text-anchor="middle">${list[idx].date.slice(5)}</text>`
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`
    + `<rect width="${W}" height="${H}" fill="#FFFFFF"/>`
    + grid + polyline + circles + valueLabels + yAxis + xAxis
    + `</svg>`

  return {
    empty: false,
    svg: 'data:image/svg+xml,' + encodeURIComponent(svg),
    count: n
  }
}

function formatDate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function round(n) {
  return Math.round(n * 100) / 100
}

module.exports = {
  getHistory,
  sortedAsc,
  sortedDesc,
  buildRows,
  byRange,
  buildChartSvg
}
