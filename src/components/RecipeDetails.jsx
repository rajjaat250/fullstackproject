import React from 'react'

export default function RecipeDetails({ recipe, onClose }) {
  return (
    <div className="modal">
      <div className="modal-card">
        <button className="close" onClick={onClose}>×</button>
        <h3>{recipe.title}</h3>
        <div className="muted">{recipe.calories} kcal • {recipe.protein_g}g protein • {recipe.carbs_g}g carbs • {recipe.fats_g}g fats</div>
        <p>{recipe.description}</p>
        <h4>Ingredients</h4>
        <ul>{recipe.ingredients.map((i, idx) => <li key={idx}>{i}</li>)}</ul>
        <h4>Steps</h4>
        <ol>{recipe.steps.map((s, idx) => <li key={idx}>{s}</li>)}</ol>
      </div>
    </div>
  )
}
