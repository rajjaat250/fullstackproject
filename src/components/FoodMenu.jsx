import React, { useState, useEffect } from 'react'
import { API_BASE } from '../config'

export default function FoodMenu({ onOrder }) {
  const [dishes, setDishes] = useState([
    { id: 'roti', title: 'Roti (per piece)', cost: 5, img: '/imgs/roti.jpg' },
    { id: 'chole', title: 'Chole Bhature (plate)', cost: 40, img: '/imgs/chole.jpg' },
    { id: 'dal', title: 'Dal Tadka (plate)', cost: 35, img: '/imgs/dal.jpg' },
    { id: 'paratha', title: 'Aloo Paratha (piece)', cost: 25, img: '/imgs/paratha.jpg' }
  ])
  const [selected, setSelected] = useState(dishes[0].id)
  const [qty, setQty] = useState(1)

  useEffect(() => {
    let mounted = true
    async function fetchMenu() {
      try {
        const res = await fetch(`${API_BASE}/api/menu`)
        if (!res.ok) throw new Error('no-menu')
        const json = await res.json()
        if (mounted) {
          const mapped = json.map(item => ({ ...item, img: `/imgs/${item.id}.jpg` }))
          setDishes(mapped)
          setSelected(mapped[0]?.id || selected)
        }
      } catch (err) {}
    }
    fetchMenu()
    return () => { mounted = false }
  }, [])

  const dish = dishes.find(d => d.id === selected) || dishes[0]

  function handleOrder(e) {
    e.preventDefault()
    if (!dish) return
    const order = { name: dish.title, dishId: dish.id, quantity: Number(qty), costPerUnit: dish.cost, date: new Date().toISOString().slice(0,10) }
    onOrder(order)
    setQty(1)
  }

  return (
    <div className="card">
      <h2>Menu — Choose your food</h2>
      <div className="menu-grid">
        {dishes.map(d => (
          <div key={d.id} className={`menu-item ${d.id===selected? 'active':''}`} onClick={() => setSelected(d.id)}>
            <img src={d.img} alt={d.title} onError={(e)=>{e.target.src='/imgs/placeholder.jpg'}} />
            <div className="menu-info">
              <strong>{d.title}</strong>
              <div className="muted">₹{d.cost} per unit</div>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleOrder} className="order-form">
        <label>Selected: <strong>{dish.title}</strong></label>
        <label>Quantity (how many rotis / plates)<input type="number" min="1" value={qty} onChange={e=>setQty(e.target.value)} /></label>
        <div className="form-row">
          <strong>Estimated: ₹{qty * (dish.cost||0)}</strong>
          <button className="btn" type="submit">Place Order</button>
        </div>
      </form>
    </div>
  )
}
