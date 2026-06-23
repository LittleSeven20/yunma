const express = require('express')
const router = express.Router()
const { getCollection, save } = require('../fileDB')
const { ok } = require('../utils/response')

// GET /v1/checkups
router.get('/', (req, res) => {
  const list = getCollection('checkups').filter(c => c.userId === req.userId)
  ok(res, list.map(c => ({ id: c.planId, date: c.date, done: c.done, updatedAt: c.updatedAt })))
})

// PATCH /v1/checkups/:id（planId）
router.patch('/:id', (req, res) => {
  const planId = req.params.id
  const { done, date, updatedAt = Date.now() } = req.body
  const list = getCollection('checkups')
  let doc = list.find(c => c.userId === req.userId && c.planId === planId)
  if (doc) {
    Object.assign(doc, { done, date, updatedAt })
  } else {
    doc = { userId: req.userId, planId, done, date, updatedAt }
    list.push(doc)
  }
  save()
  ok(res, { id: doc.planId, date: doc.date, done: doc.done, updatedAt: doc.updatedAt })
})

module.exports = router
