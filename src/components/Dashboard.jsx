import React from 'react'
import StatsChart from './StatsChart'

export default function Dashboard({ requests, onUpdate, userRole }) {
  const totals = requests.reduce((acc, r) => {
    acc.meals += (r.quantity || 0)
    acc.cost += ((r.quantity||0) * (r.costPerUnit || 0))
    if (r.status === 'approved') acc.approvedMeals += (r.quantity||0)
    return acc
  }, { meals:0, cost:0, approvedMeals:0 })

  return (
    <div className="card">
      <h2>Dashboard</h2>
      <div className="stats">
        <div>Total orders: {requests.length}</div>
        <div>Total items requested: {totals.meals}</div>
        <div>Estimated revenue: ₹{totals.cost}</div>
        <div>Items approved: {totals.approvedMeals}</div>
      </div>

      <h3>Recent orders</h3>
      <ul className="list">
        {requests.map(r => (
          <li key={r.id} className={`req ${r.status}`}>
            <div>
              <strong>{r.name}</strong> — {r.quantity} pcs on {r.date}
              <div className="muted">Status: {r.status}</div>
            </div>
            <div>
              <small>₹{r.quantity * (r.costPerUnit||0)}</small>
            </div>
          </li>
        ))}
      </ul>

      {(userRole === 'member' || userRole === 'admin') && <StatsChart requests={requests} />}
    </div>
  )
}
