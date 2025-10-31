const express = require('express')
const cors = require('cors')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')
const path = require('path')
const { openDb, initDb } = require('./db')
require('dotenv').config()

const app = express()
app.use(cors())
app.use(express.json())

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret'
const PORT = process.env.PORT || 4000

initDb().then(() => console.log('DB ready')).catch(e => console.error(e))

app.post('/api/orders', async (req, res) => {
  try {
    const { name, dishId, quantity, costPerUnit, date, notes } = req.body
    if (!name || !dishId || !quantity) return res.status(400).json({ error: 'Missing fields' })
    const db = await openDb()
    const stmt = await db.prepare('INSERT INTO orders (name, dishId, quantity, costPerUnit, date, notes, status) VALUES (?,?,?,?,?,?,?)')
    const info = await stmt.run(name, dishId, quantity, costPerUnit || 0, date || new Date().toISOString().slice(0,10), notes || '', 'pending')
    await stmt.finalize()
    res.json({ id: info.lastID })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
})

app.get('/api/menu', (req, res) => {
  const menu = [
    { id: 'roti', title: 'Roti (per piece)', cost: 5 },
    { id: 'chole', title: 'Chole Bhature (plate)', cost: 40 },
    { id: 'dal', title: 'Dal Tadka (plate)', cost: 35 },
    { id: 'paratha', title: 'Aloo Paratha (piece)', cost: 25 }
  ]
  res.json(menu)
})

app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body
    if (!username || !password) return res.status(400).json({ error: 'Missing' })
    const db = await openDb()
    const row = await db.get('SELECT * FROM admins WHERE username = ?', username)
    if (!row) return res.status(401).json({ error: 'Invalid' })
    const ok = await bcrypt.compare(password, row.password)
    if (!ok) return res.status(401).json({ error: 'Invalid' })
    const token = jwt.sign({ username: row.username, role: 'admin' }, JWT_SECRET, { expiresIn: '12h' })
    res.json({ token })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
})

function verifyAdmin(req, res, next) {
  const auth = req.headers.authorization
  if (!auth) return res.status(401).json({ error: 'No token' })
  const parts = auth.split(' ')
  if (parts.length !== 2) return res.status(401).json({ error: 'Bad token' })
  const token = parts[1]
  try {
    const payload = jwt.verify(token, JWT_SECRET)
    if (payload.role !== 'admin') return res.status(403).json({ error: 'Forbidden' })
    req.user = payload
    next()
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' })
  }
}

app.get('/api/orders', verifyAdmin, async (req, res) => {
  const db = await openDb()
  const rows = await db.all('SELECT * FROM orders ORDER BY id DESC')
  res.json(rows)
})

app.patch('/api/orders/:id', verifyAdmin, async (req, res) => {
  const id = req.params.id
  const { status } = req.body
  if (!['approved','rejected','pending'].includes(status)) return res.status(400).json({ error: 'Invalid status' })
  const db = await openDb()
  await db.run('UPDATE orders SET status = ? WHERE id = ?', status, id)
  res.json({ ok: true })
})

app.get('/api/stats', verifyAdmin, async (req, res) => {
  const db = await openDb()
  const rows = await db.all("SELECT dishId, name, SUM(quantity) as totalQuantity, SUM(quantity*costPerUnit) as revenue FROM orders GROUP BY dishId, name")
  res.json(rows)
})

app.use(express.static(path.join(__dirname, '..', 'dist')))
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'dist', 'index.html'))
})

app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
