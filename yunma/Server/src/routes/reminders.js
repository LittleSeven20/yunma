const express = require('express')
const router = express.Router()
const { getCollection, save } = require('../fileDB')
const { ok, fail } = require('../utils/response')

function format(r) {
  return {
    id: r.clientId, type: r.type, text: r.text, date: r.date,
    time: r.time, repeat: r.repeat, done: r.done, deleted: r.deleted, updatedAt: r.updatedAt
  }
}

// GET /v1/reminders?since=
router.get('/', (req, res) => {
  const since = parseInt(req.query.since) || 0
  const list = getCollection('reminders')
    .filter(r => r.userId === req.userId && (r.updatedAt || 0) > since)
  ok(res, list.map(format))
})

// POST /v1/reminders（按 clientId upsert）
router.post('/', (req, res) => {
  const { id, type, text, date, time, repeat, done = false, updatedAt = Date.now() } = req.body
  if (!id) return fail(res, '缺少 id')

  const list = getCollection('reminders')
  let doc = list.find(r => r.userId === req.userId && r.clientId === id)
  if (doc) {
    Object.assign(doc, { type, text, date, time, repeat, done, deleted: false, updatedAt })
  } else {
    doc = { userId: req.userId, clientId: id, type, text, date, time, repeat, done, deleted: false, updatedAt }
    list.push(doc)
  }
  save()
  ok(res, format(doc))
})

// PUT /v1/reminders/:id（LWW）
router.put('/:id', (req, res) => {
  const clientId = parseInt(req.params.id)
  const { updatedAt = Date.now() } = req.body
  const doc = getCollection('reminders').find(r => r.userId === req.userId && r.clientId === clientId)
  if (!doc) return fail(res, '提醒不存在', 404)

  if (updatedAt >= (doc.updatedAt || 0)) {
    ['type', 'text', 'date', 'time', 'repeat', 'done'].forEach(f => {
      if (req.body[f] !== undefined) doc[f] = req.body[f]
    })
    doc.updatedAt = updatedAt
    save()
  }
  ok(res, format(doc))
})

// DELETE /v1/reminders/:id（软删除）
router.delete('/:id', (req, res) => {
  const clientId = parseInt(req.params.id)
  const doc = getCollection('reminders').find(r => r.userId === req.userId && r.clientId === clientId)
  if (doc) {
    doc.deleted = true
    doc.updatedAt = Date.now()
    save()
  }
  ok(res, {})
})

module.exports = router
