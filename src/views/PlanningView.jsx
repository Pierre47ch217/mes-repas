import { useState } from 'react';
import Sheet from '../components/Sheet.jsx';
import { Stepper } from './RecipeForm.jsx';
import { DAYS, MEALS } from '../lib/constants.js';
import { dayDate, formatDay, shiftWeek, weekKey, weekLabel } from '../lib/week.js';
import { toast } from '../components/Toast.jsx';

const norm = (s) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export default function PlanningView({ data, setData, week, setWeek }) {
  const [slotKey, setSlotKey] = useState(null);
  const plan = data.plans[week] || {};
  const byId = Object.fromEntries(data.recipes.map((r) => [r.id, r]));
  const today = weekKey() === week ? (new Date().getDay() + 6) % 7 : -1;
  const filled = Object.keys(plan).length;

  const setSlot = (key, value) =>
    setData((d) => {
      const wk = { ...(d.plans[week] || {}) };
      if (value) wk[key] = value;
      else delete wk[key];
      return { ...d, plans: { ...d.plans, [week]: wk } };
    });

  const randomFor = (key) => {
    if (!data.recipes.length) return toast('Ajoute d’abord des recettes');
    // On évite les recettes déjà prévues cette semaine si possible
    const used = new Set(Object.values(plan).map((s) => s.recipeId));
    const pool = data.recipes.filter((r) => !used.has(r.id));
    const list = pool.length ? pool : data.recipes;
    const r = list[Math.floor(Math.random() * list.length)];
    setSlot(key, { recipeId: r.id, servings: r.servings });
    toast(`🎲 ${r.name}`);
  };

  const duplicatePrev = () => {
    const prev = data.plans[shiftWeek(week, -1)];
    if (!prev || !Object.keys(prev).length) return toast('La semaine précédente est vide');
    if (filled && !confirm('Remplacer le planning de cette semaine par celui de la semaine précédente ?')) return;
    const copy = Object.fromEntries(Object.entries(prev).filter(([, s]) => byId[s.recipeId]));
    setData((d) => ({ ...d, plans: { ...d.plans, [week]: copy } }));
    toast('Semaine dupliquée');
  };

  const clearWeek = () => {
    if (!confirm('Vider le planning de cette semaine ?')) return;
    setData((d) => ({ ...d, plans: { ...d.plans, [week]: {} } }));
  };

  return (
    <>
      <header className="topbar">
        <button className="icon-btn" aria-label="Semaine précédente" onClick={() => setWeek(shiftWeek(week, -1))}>‹</button>
        <div className="week-title">
          <h1>{weekLabel(week)}</h1>
          {week !== weekKey() ? (
            <button className="link" onClick={() => setWeek(weekKey())}>Revenir à cette semaine</button>
          ) : (
            <span className="muted">Cette semaine · {filled}/14 repas</span>
          )}
        </div>
        <button className="icon-btn" aria-label="Semaine suivante" onClick={() => setWeek(shiftWeek(week, 1))}>›</button>
      </header>

      <div className="subbar">
        <button className="btn small" onClick={duplicatePrev}>⧉ Dupliquer la semaine précédente</button>
        {filled > 0 && <button className="btn small" onClick={clearWeek}>Vider</button>}
      </div>

      <ul className="list">
        {DAYS.map((day, i) => (
          <li key={day.key} className={i === today ? 'card day today' : 'card day'}>
            <div className="day-head">
              <strong>{day.label}</strong>
              <span className="muted">{formatDay(dayDate(week, i))}</span>
            </div>
            {MEALS.map((meal) => {
              const key = `${day.key}-${meal.key}`;
              const slot = plan[key];
              const recipe = slot && byId[slot.recipeId];
              return (
                <div key={key} className="slot">
                  <span className="slot-label">{meal.label}</span>
                  {recipe ? (
                    <button className="slot-btn filled" onClick={() => setSlotKey(key)}>
                      <span className="grow">{recipe.name}</span>
                      <span className="badge">{slot.servings} p.</span>
                    </button>
                  ) : (
                    <>
                      <button className="slot-btn empty" onClick={() => setSlotKey(key)}>+ Choisir</button>
                      <button className="icon-btn ghost" aria-label={`Recette au hasard – ${day.label} ${meal.label}`} onClick={() => randomFor(key)}>🎲</button>
                    </>
                  )}
                </div>
              );
            })}
          </li>
        ))}
      </ul>

      {slotKey && (
        <SlotSheet
          key={slotKey}
          title={(() => {
            const [d, m] = slotKey.split('-');
            return `${DAYS.find((x) => x.key === d).label} · ${MEALS.find((x) => x.key === m).label}`;
          })()}
          slot={plan[slotKey]}
          recipes={data.recipes}
          onSave={(v) => { setSlot(slotKey, v); setSlotKey(null); }}
          onClose={() => setSlotKey(null)}
        />
      )}
    </>
  );
}

function SlotSheet({ title, slot, recipes, onSave, onClose }) {
  const [recipeId, setRecipeId] = useState(slot?.recipeId || null);
  const [servings, setServings] = useState(slot?.servings || null);
  const [query, setQuery] = useState('');
  const chosen = recipes.find((r) => r.id === recipeId);
  const list = recipes
    .filter((r) => !query || norm(r.name).includes(norm(query)))
    .sort((a, b) => a.name.localeCompare(b.name, 'fr'));

  const pick = (r) => {
    setRecipeId(r.id);
    if (!slot || !servings) setServings(r.servings);
  };

  const random = () => {
    if (!recipes.length) return;
    const pool = recipes.length > 1 ? recipes.filter((r) => r.id !== recipeId) : recipes;
    pick(pool[Math.floor(Math.random() * pool.length)]);
  };

  return (
    <Sheet title={title} onClose={onClose}>
      <div className="field">
        <span>Portions</span>
        <Stepper value={servings || chosen?.servings || 2} onChange={setServings} />
      </div>
      <div className="search-row">
        <input className="input" type="search" placeholder="Rechercher…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button className="icon-btn" aria-label="Recette au hasard" onClick={random}>🎲</button>
      </div>
      {recipes.length === 0 && <p className="empty">Aucune recette. Crée-en une dans l’onglet Recettes.</p>}
      <ul className="list pick-list">
        {list.map((r) => (
          <li key={r.id}>
            <button className={r.id === recipeId ? 'card list-item selected' : 'card list-item'} onClick={() => pick(r)}>
              <span className="grow">{r.name}</span>
              {r.id === recipeId && <span aria-hidden>✓</span>}
            </button>
          </li>
        ))}
      </ul>
      <div className="sheet-footer">
        {slot && <button className="btn danger block" onClick={() => onSave(null)}>Retirer</button>}
        <button
          className="btn primary block"
          disabled={!chosen}
          onClick={() => onSave({ recipeId, servings: servings || chosen.servings })}
        >Valider</button>
      </div>
    </Sheet>
  );
}
