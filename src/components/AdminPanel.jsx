import React from 'react'

export default function AdminPanel({ requests, onUpdate }) {
  const pending = requests.filter(r => r.status === 'pending')

  function approve(id) { onUpdate(id, { status: 'approved' }) }
  function reject(id) { onUpdate(id, { status: 'rejected' }) }

  return (
    <div className="card">
      <h2>Admin Panel</h2>
      {pending.length === 0 && <div className="muted">No pending orders</div>}
      <ul className="list">
        {pending.map(r => (
          <li key={r.id} className="req">
            <div>
              <strong>{r.name}</strong> — {r.quantity} pcs on {r.date}
              <div className="muted">Dish: {r.name} • Notes: {r.notes || '—'}</div>
            </div>
            <div className="actions">
              <button className="btn small" onClick={() => approve(r.id)}>Approve</button>
              <button className="btn outline small" onClick={() => reject(r.id)}>Reject</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
