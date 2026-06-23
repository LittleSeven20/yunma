const mongoose = require('mongoose')

// 产检计划：规范内容由客户端/规范表生成，服务端主要持久化 done 状态
const checkupSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  planId: { type: String, required: true },     // 对应客户端 checkupPlan 的 id，如 checkup-ogtt
  date: { type: String, default: '' },          // YYYY-MM-DD
  done: { type: Boolean, default: false },
  updatedAt: { type: Number, default: () => Date.now() }
}, { timestamps: true })

checkupSchema.index({ userId: 1, planId: 1 }, { unique: true })

module.exports = mongoose.model('Checkup', checkupSchema)
