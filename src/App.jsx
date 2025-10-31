import React, { useState, useEffect } from 'react'
import FoodMenu from './components/FoodMenu'
import Dashboard from './components/Dashboard'
import AdminPanel from './components/AdminPanel'
import RecipeList from './components/RecipeList'
import AdminLogin from './components/AdminLogin'
import { loadData, saveData } from './utils/storage'
import { API_BASE } from './config'

export default function App() {
  const [requests, setRequests] = useState(() => loadData('requests') || [])
  const [recipes] = useState(() => loadData('recipes') || [])
  const [userRole, setUserRole] = useState('student')
  const [showLogin, setShowLogin] = useState(false)
  const [token, setToken] = useState(() => loadData('token') || null)

  useEffect(() => saveData('recipes', recipes), [recipes])
  useEffect(() => saveData('token', token), [token])

  useEffect(() => {
    let mounted = true
    async function fetchOrders() {
      try {
        const res = await fetch(`${API_BASE}/api/orders`, { headers: token ? { Authorization: `Bearer ${token}` } : {} })
        if (!res.ok) throw new Error('no-auth')
        const data = await res.json()
        if (mounted) setRequests(data)
      } catch (err) {
        const local = loadData('requests') || []
        setRequests(local)
      }
    }
    fetchOrders()
    return () => { mounted = false }
  }, [token])

  useEffect(() => saveData('requests', requests), [requests])

  async function submitRequest(req) {
    try {
      const res = await fetch(`${API_BASE}/api/orders`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(req)
      })
      if (!res.ok) throw new Error('server')
      const json = await res.json()
      const added = { ...req, id: json.id, status: 'pending' }
      setRequests(prev => [added, ...prev])
    } catch (err) {
      const localEntry = { ...req, id: Date.now(), status: 'pending' }
      setRequests(prev => [localEntry, ...prev])
    }
  }

  async function updateRequest(id, updates) {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r))
    try {
      if (!token) throw new Error('no-token')
      await fetch(`${API_BASE}/api/orders/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(updates) })
    } catch (err) {
      console.warn('Could not update backend — change kept locally')
    }
  }

  function toggleRole() {
    setUserRole(r => r === 'student' ? 'member' : 'student')
  }

  function handleAdminLoginResult({ success, token }) {
    setShowLogin(false)
    if (success) {
      setToken(token)
      setUserRole('admin')
    }
  }

  return (
    <div className="app">
      <header className="header">
        <div className="logo">🍲 <strong>College Food Saver</strong></div>
        <div className="header-actions">
          <button onClick={toggleRole} className="btn small">Switch to {userRole === 'student' ? 'Member' : 'Student'} View</button>
          <button onClick={() => setShowLogin(true)} className="btn outline small">Admin Login</button>
        </div>
      </header>

      <main className="container">
        <section className="left">
          <FoodMenu onOrder={submitRequest} />
          <RecipeList recipes={recipes} />
        </section>

        <section className="right">
          <Dashboard requests={requests} onUpdate={updateRequest} userRole={userRole} />
          {userRole === 'admin' && <AdminPanel requests={requests} onUpdate={updateRequest} token={token} />}
        </section>
      </main>

      <footer className="footer">
        <small>Demo — frontend attempts to use backend at <code>{API_BASE}</code>; if backend unavailable the app falls back to localStorage. Admin credentials seeded: <code>admin/admin123</code></small>
      </footer>

      {showLogin && <AdminLogin onClose={() => setShowLogin(false)} onAuth={handleAdminLoginResult} />}
    </div>
  )
}
