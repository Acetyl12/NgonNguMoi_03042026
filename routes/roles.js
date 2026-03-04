var express = require('express')
var router = express.Router()
var store = require('../utils/data')
var idh = require('../utils/idHandler')

router.get('/', function (req, res) {
  return res.json(store.dataRole)
})

router.get('/:id', function (req, res) {
  const id = req.params.id
  const role = store.dataRole.find(r => r.id === id)
  if (!role) return res.status(404).json({ message: 'Role not found' })
  return res.json(role)
})

router.post('/', function (req, res) {
  const name = req.body && req.body.name
  const description = req.body && req.body.description
  if (!name) return res.status(400).json({ message: 'name is required' })
  const id = idh.nextRoleId(store.dataRole)
  const now = idh.nowIso()
  const role = { id, name, description: description || '', creationAt: now, updatedAt: now }
  store.dataRole.push(role)
  return res.status(201).json(role)
})

router.put('/:id', function (req, res) {
  const id = req.params.id
  const idx = store.dataRole.findIndex(r => r.id === id)
  if (idx < 0) return res.status(404).json({ message: 'Role not found' })
  const current = store.dataRole[idx]
  const next = {
    ...current,
    name: req.body && req.body.name !== undefined ? req.body.name : current.name,
    description: req.body && req.body.description !== undefined ? req.body.description : current.description,
    updatedAt: idh.nowIso()
  }
  store.dataRole[idx] = next
  return res.json(next)
})

router.delete('/:id', function (req, res) {
  const id = req.params.id
  const idx = store.dataRole.findIndex(r => r.id === id)
  if (idx < 0) return res.status(404).json({ message: 'Role not found' })
  const removed = store.dataRole.splice(idx, 1)[0]
  for (const u of store.dataUser) {
    if (u.role && u.role.id === id) {
      u.role = null
      u.updatedAt = idh.nowIso()
    }
  }
  return res.json(removed)
})

router.get('/:id/users', function (req, res) {
  const id = req.params.id
  const role = store.dataRole.find(r => r.id === id)
  if (!role) return res.status(404).json({ message: 'Role not found' })
  const users = store.dataUser.filter(u => u.role && u.role.id === id)
  return res.json(users)
})

module.exports = router
