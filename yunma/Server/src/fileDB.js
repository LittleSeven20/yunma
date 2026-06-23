// ============================================
// 轻量文件存储（本地开发用，无需 MongoDB）
// 数据持久化到 Server/data.json
// ============================================
const fs = require('fs')
const path = require('path')

const DATA_FILE = path.join(__dirname, '..', 'data.json')

const empty = {
  users: [],       // { id, openid, dueDate, lmpDate, profileUpdatedAt }
  reminders: [],   // { userId, clientId, type, text, date, time, repeat, done, deleted, updatedAt }
  checkups: [],    // { userId, planId, date, done, updatedAt }
  health: [],      // { userId, clientId, kind, value, recordedAt, updatedAt }
  products: []     // { itemId, title, pictUrl, price, tpwd, clickUrl, category, sort, online, updatedAt }
}

let db = null

function load() {
  if (db) return db
  try {
    if (fs.existsSync(DATA_FILE)) {
      db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))
    } else {
      db = JSON.parse(JSON.stringify(empty))
    }
  } catch (e) {
    db = JSON.parse(JSON.stringify(empty))
  }
  // 补全缺失的集合
  for (const k of Object.keys(empty)) {
    if (!db[k]) db[k] = []
  }
  return db
}

function save() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), 'utf8')
}

function getCollection(name) {
  load()
  return db[name]
}

module.exports = { load, save, getCollection, DATA_FILE }
