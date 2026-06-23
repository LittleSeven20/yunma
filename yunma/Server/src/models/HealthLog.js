const mongoose = require('mongoose')

// 健康记录：体重 / 血压 / 胎动
const healthLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  clientId: { type: Number, required: true },
  kind: { type: String, required: true },        // weight | bp | fetal
  // value 结构随 kind 不同：
  //   weight: { value: '62.5' }
  //   bp:     { systolic: 118, diastolic: 75 }
  //   fetal:  { count: 12 }
  value: { type: mongoose.Schema.Types.Mixed, default: {} },
  recordedAt: { type: Number, default: () => Date.now() },
  updatedAt: { type: Number, default: () => Date.now() }
}, { timestamps: true })

healthLogSchema.index({ userId: 1, clientId: 1 }, { unique: true })

module.exports = mongoose.model('HealthLog', healthLogSchema)
