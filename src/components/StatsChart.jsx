import React from 'react'

export default function StatsChart({ requests }) {
  const counts = requests.reduce((acc, r) => { acc[r.name] = (acc[r.name]||0) + (r.quantity||0); return acc }, {})
  const entries = Object.entries(counts)
  if (entries.length === 0) return <div className="muted">No data yet for chart</div>

  const max = Math.max(...entries.map(e=>e[1]))

  return (
    <div style={{marginTop:12}}>
      <h4>Demand by dish</h4>
      <div className="chart">
        {entries.map(([name, val]) => {
          const h = max === 0 ? 0 : Math.round((val / max) * 120)
          return (
            <div key={name} className="chart-bar">
              <div className="bar" style={{height: `${h}px`}} title={`${val}`} />
              <div className="bar-label">{name} ({val})</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
