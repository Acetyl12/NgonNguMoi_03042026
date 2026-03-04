function nextRoleId(roles) {
  let max = 0
  for (const r of roles) {
    if (r && typeof r.id === 'string' && r.id.startsWith('r')) {
      const n = parseInt(r.id.slice(1), 10)
      if (!Number.isNaN(n) && n > max) max = n
    }
  }
  return `r${max + 1}`
}

function nowIso() {
  return new Date().toISOString()
}

module.exports = { nextRoleId, nowIso }
