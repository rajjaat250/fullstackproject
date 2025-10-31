const sqlite3 = require('sqlite3')
const { open } = require('sqlite')
const bcrypt = require('bcrypt')
const path = require('path')

const DB_PATH = path.join(__dirname, 'data.sqlite')

async function openDb() {
  return open({ filename: DB_PATH, driver: sqlite3.Database })
}

async function initDb() {
  const db = await openDb()
  await db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      password TEXT
    );
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      dishId TEXT,
      quantity INTEGER,
      costPerUnit REAL,
      date TEXT,
      notes TEXT,
      status TEXT
    );
  `)

  const admin = await db.get('SELECT * FROM admins WHERE username = ?', 'admin')
  if (!admin) {
    const pw = process.env.ADMIN_PASSWORD || 'admin123'
    const hash = await bcrypt.hash(pw, 10)
    await db.run('INSERT INTO admins (username, password) VALUES (?,?)', 'admin', hash)
    console.log('Seeded admin user (username: admin)')
  }
}

module.exports = { openDb, initDb }
