import React, { useState } from 'react'
import RecipeDetails from './RecipeDetails'

export default function RecipeList({ recipes }) {
  const [selected, setSelected] = useState(null)
  return (
    <div className="card">
      <h2>Healthy Recipes</h2>
      <ul className="list">
        {recipes.map(r => (
          <li key={r.id} className="req" onClick={() => setSelected(r)}>
            <div>
              <strong>{r.title}</strong>
              <div className="muted">{r.calories} kcal • {r.protein_g}g protein</div>
            </div>
            <div>View</div>
          </li>
        ))}
      </ul>

      {selected && <RecipeDetails recipe={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
