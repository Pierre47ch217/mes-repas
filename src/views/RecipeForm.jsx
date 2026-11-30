import { useMemo, useState } from 'react';
import Sheet from '../components/Sheet.jsx';
import { AISLES, UNITS } from '../lib/constants.js';
import { uid } from '../lib/id.js';
import { parseQty } from '../lib/format.js';

const emptyIng = () => ({ key: uid(), name: '', qty: '', unit: '', aisle: 'Épicerie' });

export default function RecipeForm({ recipe, allRecipes, onSave, onClose }) {
  const [name, setName] = useState(recipe?.name || '');
  const [servings, setServings] = useState(recipe?.servings || 4);
  const [ings, setIngs] = useState(() =>
    recipe?.ingredients?.length
      ? recipe.ingredients.map((i) => ({ ...i, key: uid(), qty: i.qty === '' ? '' : String(i.qty).replace('.', ',') }))
      : [emptyIng()]
  );
  const [steps, setSteps] = useState(() => (recipe?.steps?.length ? recipe.steps : ['']));

  // Ingrédients déjà connus → suggestions + rayon pré-rempli
  const known = useMemo(() => {
    const m = new Map();
    allRecipes.forEach((r) => r.ingredients.forEach((i) => m.set(i.name.trim().toLowerCase(), i)));
    return m;
  }, [allRecipes]);

  const updateIng = (key, patch) =>
    setIngs((list) =>
      list.map((i) => {
        if (i.key !== key) return i;
        const next = { ...i, ...patch };
        if (patch.name !== undefined) {
          const k = known.get(patch.name.trim().toLowerCase());
          if (k) next.aisle = k.aisle;
          if (k && !i.unit && k.unit) next.unit = k.unit;
        }
        return next;
      })
    );

  const canSave = name.trim() && Number(servings) > 0;

  const save = () => {
    if (!canSave) return;
    onSave({
      id: recipe?.id || uid(),
      name: name.trim(),
      servings: Number(servings),
      ingredients: ings
        .filter((i) => i.name.trim())
        .map(({ name, qty, unit, aisle }) => ({ name: name.trim(), qty: parseQty(qty), unit, aisle })),
      steps: steps.map((s) => s.trim()).filter(Boolean),
    });
  };

  return (
    <Sheet
      title={recipe ? 'Modifier la recette' : 'Nouvelle recette'}
      onClose={onClose}
    >
      <label className="field">
        <span>Nom</span>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex. Gratin dauphinois" />
      </label>
      <label className="field">
        <span>Nombre de portions</span>
        <Stepper value={servings} onChange={setServings} />
      </label>

      <h3 className="section-title">Ingrédients</h3>
      <datalist id="known-ings">
        {[...known.values()].map((i) => <option key={i.name} value={i.name} />)}
      </datalist>
      <datalist id="units">
        {UNITS.filter(Boolean).map((u) => <option key={u} value={u} />)}
      </datalist>
      <ul className="list">
        {ings.map((i) => (
          <li key={i.key} className="card ing-edit">
            <input
              className="input"
              list="known-ings"
              placeholder="Ingrédient"
              value={i.name}
              onChange={(e) => updateIng(i.key, { name: e.target.value })}
            />
            <div className="ing-row">
              <input
                className="input qty"
                inputMode="decimal"
                placeholder="Qté"
                value={i.qty}
                onChange={(e) => updateIng(i.key, { qty: e.target.value })}
              />
              <input
                className="input unit"
                list="units"
                placeholder="Unité"
                value={i.unit}
                onChange={(e) => updateIng(i.key, { unit: e.target.value })}
              />
              <select className="input aisle" value={i.aisle} onChange={(e) => updateIng(i.key, { aisle: e.target.value })}>
                {AISLES.map((a) => <option key={a}>{a}</option>)}
              </select>
              <button
                className="icon-btn ghost"
                aria-label="Retirer l’ingrédient"
                onClick={() => setIngs((l) => (l.length > 1 ? l.filter((x) => x.key !== i.key) : [emptyIng()]))}
              >🗑️</button>
            </div>
          </li>
        ))}
      </ul>
      <button className="btn small" style={{ marginTop: 8 }} onClick={() => setIngs((l) => [...l, emptyIng()])}>
        + Ajouter un ingrédient
      </button>

      <h3 className="section-title">Étapes (facultatif)</h3>
      <ol className="steps-edit">
        {steps.map((s, idx) => (
          <li key={idx}>
            <textarea
              className="input"
              rows={2}
              value={s}
              placeholder={`Étape ${idx + 1}`}
              onChange={(e) => setSteps((l) => l.map((x, j) => (j === idx ? e.target.value : x)))}
            />
            <button
              className="icon-btn ghost"
              aria-label="Retirer l’étape"
              onClick={() => setSteps((l) => (l.length > 1 ? l.filter((_, j) => j !== idx) : ['']))}
            >🗑️</button>
          </li>
        ))}
      </ol>
      <button className="btn small" onClick={() => setSteps((l) => [...l, ''])}>+ Ajouter une étape</button>

      <div className="sheet-footer">
        <button className="btn block" onClick={onClose}>Annuler</button>
        <button className="btn primary block" disabled={!canSave} onClick={save}>Enregistrer</button>
      </div>
    </Sheet>
  );
}

export function Stepper({ value, onChange, min = 1, max = 30 }) {
  const n = Number(value) || min;
  return (
    <div className="stepper">
      <button type="button" className="icon-btn" aria-label="Moins" onClick={() => onChange(Math.max(min, n - 1))}>−</button>
      <span className="stepper-value">{n}</span>
      <button type="button" className="icon-btn" aria-label="Plus" onClick={() => onChange(Math.min(max, n + 1))}>+</button>
    </div>
  );
}
