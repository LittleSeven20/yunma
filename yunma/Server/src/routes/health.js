const express = require('express')
const router = express.Router()
const { getCollection, save } = require('../fileDB')
const { ok, fail } = require('../utils/response')

function format(h) {
  return { id: h.clientId, kind: h.kind, value: h.value, recordedAt: h.recordedAt, updatedAt: h.updatedAt }
}

// GET /v1/health?since=&kind=
router.get('/', (req, res) => {
  const since = parseInt(req.query.since) || 0
  let list = getCollection('health')
    .filter(h => h.userId === req.userId && (h.updatedAt || 0) > since)
  if (req.query.kind) list = list.filter(h => h.kind === req.query.kind)
  list.sort((a, b) => (a.recordedAt || 0) - (b.recordedAt || 0))
  ok(res, list.map(format))
})

// POST /v1/health（按 clientId upsert）
router.post('/', (req, res) => {
  const { id, kind, value, recordedAt = Date.now(), updatedAt = Date.now() } = req.body
  if (!id || !kind) return fail(res, '缺少 id 或 kind')

  const list = getCollection('health')
  let doc = list.find(h => h.userId === req.userId && h.clientId === id)
  if (doc) {
    Object.assign(doc, { kind, value, recordedAt, updatedAt })
  } else {
    doc = { userId: req.userId, clientId: id, kind, value, recordedAt, updatedAt }
    list.push(doc)
  }
  save()
  ok(res, format(doc))
})

module.exports = router
