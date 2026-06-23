const express = require('express')
const router = express.Router()
const { getCollection, save } = require('../fileDB')
const { ok, fail } = require('../utils/response')

function findUser(userId) {
  return getCollection('users').find(u => u.id === userId)
}

// GET /v1/profile
router.get('/', (req, res) => {
  const user = findUser(req.userId)
  if (!user) return fail(res, '用户不存在', 404)
  ok(res, { dueDate: user.dueDate, lmpDate: user.lmpDate, profileUpdatedAt: user.profileUpdatedAt })
})

// PUT /v1/profile（LWW）
router.put('/', (req, res) => {
  const { dueDate, lmpDate, updatedAt = Date.now() } = req.body
  const user = findUser(req.userId)
  if (!user) return fail(res, '用户不存在', 404)

  if (updatedAt >= (user.profileUpdatedAt || 0)) {
    if (dueDate !== undefined) user.dueDate = dueDate
    if (lmpDate !== undefined) user.lmpDate = lmpDate
    user.profileUpdatedAt = updatedAt
    save()
  }
  ok(res, { dueDate: user.dueDate, lmpDate: user.lmpDate })
})

module.exports = router
