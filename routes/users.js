var express = require('express')
var slugify = require('slugify')
var router = express.Router()
var store = require('../utils/data')
var idh = require('../utils/idHandler')

router.get('/', function (req, res) {
  return res.json(store.dataUser)
})

router.get('/:username', function (req, res) {
  const username = req.params.username
  const user = store.dataUser.find(u => u.username === username)
  if (!user) return res.status(404).json({ message: 'User not found' })
  return res.json(user)
})

router.post('/', function (req, res) {
  const body = req.body || {}
  let username = body.username
  if (!username) {
    if (!body.fullName) return res.status(400).json({ message: 'username or fullName is required' })
    username = slugify(body.fullName, { lower: true, strict: true })
  }
  if (store.dataUser.some(u => u.username === username)) {
    return res.status(409).json({ message: 'username already exists' })
  }
  const now = idh.nowIso()
  let role = null
  const roleId = body.roleId
  if (roleId) {
    const r = store.dataRole.find(x => x.id === roleId)
    if (!r) return res.status(400).json({ message: 'roleId is invalid' })
    role = { id: r.id, name: r.name, description: r.description }
  }
  const user = {
    username,
    password: body.password || '123456',
    email: body.email || '',
    fullName: body.fullName || username,
    avatarUrl: body.avatarUrl || 'https://i.sstatic.net/l60Hf.png',
    status: body.status !== undefined ? !!body.status : true,
    loginCount: body.loginCount !== undefined ? body.loginCount : 0,
    role,
    creationAt: now,
    updatedAt: now
  }
  store.dataUser.push(user)
  return res.status(201).json(user)
})

router.put('/:username', function (req, res) {
  const username = req.params.username
  const idx = store.dataUser.findIndex(u => u.username === username)
  if (idx < 0) return res.status(404).json({ message: 'User not found' })
  const current = store.dataUser[idx]
  const body = req.body || {}
  let role = current.role
  if (body.roleId !== undefined) {
    if (body.roleId === null) {
      role = null
    } else {
      const r = store.dataRole.find(x => x.id === body.roleId)
      if (!r) return res.status(400).json({ message: 'roleId is invalid' })
      role = { id: r.id, name: r.name, description: r.description }
    }
  }
  const next = {
    ...current,
    password: body.password !== undefined ? body.password : current.password,
    email: body.email !== undefined ? body.email : current.email,
    fullName: body.fullName !== undefined ? body.fullName : current.fullName,
    avatarUrl: body.avatarUrl !== undefined ? body.avatarUrl : current.avatarUrl,
    status: body.status !== undefined ? !!body.status : current.status,
    loginCount: body.loginCount !== undefined ? body.loginCount : current.loginCount,
    role,
    updatedAt: idh.nowIso()
  }
  store.dataUser[idx] = next
  return res.json(next)
})

router.delete('/:username', function (req, res) {
  const username = req.params.username
  const idx = store.dataUser.findIndex(u => u.username === username)
  if (idx < 0) return res.status(404).json({ message: 'User not found' })
  const removed = store.dataUser.splice(idx, 1)[0]
  return res.json(removed)
})

module.exports = router
