const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
  openid: { type: String, required: true, unique: true, index: true },
  // 孕期基准信息
  dueDate: { type: String, default: '' },   // YYYY-MM-DD
  lmpDate: { type: String, default: '' },   // YYYY-MM-DD
  profileUpdatedAt: { type: Number, default: 0 }
}, { timestamps: true })

module.exports = mongoose.model('User', userSchema)
