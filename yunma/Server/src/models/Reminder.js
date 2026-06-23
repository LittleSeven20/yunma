const mongoose = require('mongoose')

const reminderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  // 客户端生成的 id（时间戳），用于多端按 id 合并
  clientId: { type: Number, required: true },
  type: { type: String, default: 'custom' },   // medicine/diet/exercise/checkup/custom
  text: { type: String, default: '' },
  date: { type: String, default: '' },          // YYYY-MM-DD
  time: { type: String, default: '' },          // HH:mm
  repeat: { type: String, default: 'once' },    // once/daily/weekly
  done: { type: Boolean, default: false },
  deleted: { type: Boolean, default: false },   // 软删除，便于展示层过滤
  updatedAt: { type: Number, default: () => Date.now() }
}, { timestamps: true })

reminderSchema.index({ userId: 1, clientId: 1 }, { unique: true })

module.exports = mongoose.model('Reminder', reminderSchema)
