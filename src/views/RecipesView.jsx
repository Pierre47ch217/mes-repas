import { useState } from 'react';
import Sheet from '../components/Sheet.jsx';
import RecipeForm from './RecipeForm.jsx';
import { formatIngredient } from '../lib/format.js';
import { toast } from '../components/Toast.jsx';

const norm = (s) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export default function RecipesView({ data, setData }) {
  const [query, setQuery] = useState('');
  const [viewing, setViewing] = useState(null); // id
  const [editing, setEditing] = useState(null); // recette | 'new'

  const recipes = [...data.recipes]
    .filter((r) => !query || norm(r.name).includes(norm(query)) || r.ingredients.some((i) => norm(i.name).includes(norm(query))))
    .sort((a, b) => a.name.localeCompare(b.name, 'fr'));

  const current = data.recipes.find((r) => r.id === viewing);

  const save = (recipe) => {
    setData((d) => {
      const exists = d.recipes.some((r) => r.id === recipe.id);
      return { ...d, recipes: exists ? d.recipes.map((r) => (r.id === recipe.id ? recipe : r)) : [...d.recipes, recipe] };
    });
    setEditing(null);
    setViewing(recipe.id);
    toast('Recette enregistrée');
  };

  const remove = (recipe) => {
    const uses = Object.values(data.plans).reduce(
      (n, week) => n + Object.values(week).filter((s) => s.recipeId === recipe.id).length, 0
    );
    const msg = uses
      ? `Supprimer « ${recipe.name} » ? Elle sera aussi retirée de ${uses} créneau(x) du planning.`
      : `Supprimer « ${recipe.name} » ?`;
    if (!confirm(msg)) return;
    setData((d) => {
      const plans = {};
      for (const [wk, slots] of Object.entries(d.plans)) {
        plans[wk] = Object.fromEntries(Object.entries(slots).filter(([, s]) => s.recipeId !== recipe.id));
      }
      return { ...d, recipes: d.recipes.filter((r) => r.id !== recipe.id), plans };
    });
    setViewing(null);
    toast('Recette supprimée');
  };

  return (
    <>
      <header className="topbar"><h1>Recettes</h1><span className="muted">{data.recipes.length}</span></header>
      <input
        className="input search"
        type="search"
        placeholder="Rechercher une recette ou un ingrédient…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {recipes.length === 0 ? (
        <p className="empty">{query ? 'Aucune recette trouvée.' : 'Aucune recette. Appuie sur + pour en créer une.'}</p>
      ) : (
        <ul className="list">
          {recipes.map((r) => (
            <li key={r.id}>
              <button className="card list-item" onClick={() => setViewing(r.id)}>
                <span className="grow">
                  <strong>{r.name}</strong>
                  <div className="muted">{r.servings} portions · {r.ingredients.length} ingrédients</div>
                </span>
                <span className="muted" aria-hidden>›</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <button className="fab" aria-label="Nouvelle recette" onClick={() => setEditing('new')}>+</button>

      {current && !editing && (
        <Sheet title={current.name} onClose={() => setViewing(null)}>
          <p className="muted">Pour {current.servings} portions</p>
          <h3 className="section-title">Ingrédients</h3>
          <ul className="ing-list">
            {current.ingredients.map((i, idx) => (
              <li key={idx}>
                <span>{formatIngredient(i)}</span>
                <span className="muted">{i.aisle}</span>
              </li>
            ))}
          </ul>
          {current.steps.length > 0 && (
            <>
              <h3 className="section-title">Préparation</h3>
              <ol className="steps">{current.steps.map((s, idx) => <li key={idx}>{s}</li>)}</ol>
            </>
          )}
          <div className="sheet-footer">
            <button className="btn danger block" onClick={() => remove(current)}>Supprimer</button>
            <button className="btn primary block" onClick={() => setEditing(current)}>Modifier</button>
          </div>
        </Sheet>
      )}

      {editing && (
        <RecipeForm
          recipe={editing === 'new' ? null : editing}
          allRecipes={data.recipes}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
