import { useMemo, useState } from 'react';
import { AISLES } from '../lib/constants.js';
import { buildList, groupByAisle, toText } from '../lib/shopping.js';
import { shiftWeek, weekKey, weekLabel } from '../lib/week.js';
import { uid } from '../lib/id.js';
import { toast } from '../components/Toast.jsx';

export default function ShoppingView({ data, setData, week, setWeek }) {
  const [label, setLabel] = useState('');
  const [aisle, setAisle] = useState('Autre');
  const [hideChecked, setHideChecked] = useState(false);

  const state = data.shopping[week] || { checked: {}, extras: [] };
  const checked = state.checked || {};
  const extras = state.extras || [];

  const items = useMemo(() => {
    const generated = buildList(data.plans[week], data.recipes);
    const free = extras.map((e) => ({ key: `extra:${e.id}`, name: e.label, aisle: e.aisle, qty: '', extraId: e.id, recipes: [] }));
    return [...generated, ...free];
  }, [data.plans, data.recipes, week, extras]);

  const groups = groupByAisle(items);
  const isChecked = (it) => !!checked[it.key];
  const done = items.filter(isChecked).length;

  const updateWeek = (fn) =>
    setData((d) => {
      const cur = d.shopping[week] || { checked: {}, extras: [] };
      return { ...d, shopping: { ...d.shopping, [week]: fn({ checked: {}, extras: [], ...cur }) } };
    });

  const toggle = (key) =>
    updateWeek((s) => {
      const c = { ...s.checked };
      if (c[key]) delete c[key];
      else c[key] = true;
      return { ...s, checked: c };
    });

  const addExtra = (e) => {
    e.preventDefault();
    const text = label.trim();
    if (!text) return;
    updateWeek((s) => ({ ...s, extras: [...s.extras, { id: uid(), label: text, aisle }] }));
    setLabel('');
  };

  const removeExtra = (id) =>
    updateWeek((s) => {
      const c = { ...s.checked };
      delete c[`extra:${id}`];
      return { ...s, checked: c, extras: s.extras.filter((x) => x.id !== id) };
    });

  const uncheckAll = () => updateWeek((s) => ({ ...s, checked: {} }));

  const share = async () => {
    const text = toText(week, groups, isChecked);
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Liste de courses', text });
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      toast('Liste copiée dans le presse-papier');
    } catch {
      prompt('Copie la liste :', text);
    }
  };

  return (
    <>
      <header className="topbar">
        <button className="icon-btn" aria-label="Semaine précédente" onClick={() => setWeek(shiftWeek(week, -1))}>‹</button>
        <div className="week-title">
          <h1>Courses</h1>
          {week !== weekKey() ? (
            <button className="link" onClick={() => setWeek(weekKey())}>{weekLabel(week)} · revenir</button>
          ) : (
            <span className="muted">{weekLabel(week)}</span>
          )}
        </div>
        <button className="icon-btn" aria-label="Semaine suivante" onClick={() => setWeek(shiftWeek(week, 1))}>›</button>
      </header>

      <form className="add-extra" onSubmit={addExtra}>
        <input className="input" placeholder="Ajouter un article (ex. éponges)" value={label} onChange={(e) => setLabel(e.target.value)} />
        <select className="input" value={aisle} onChange={(e) => setAisle(e.target.value)} aria-label="Rayon">
          {AISLES.map((a) => <option key={a}>{a}</option>)}
        </select>
        <button className="icon-btn primary-icon" aria-label="Ajouter" disabled={!label.trim()}>+</button>
      </form>

      {items.length === 0 ? (
        <p className="empty">Ta liste est vide.<br />Planifie des repas pour cette semaine ou ajoute des articles libres.</p>
      ) : (
        <>
          <div className="progress-row">
            <div className="progress"><div style={{ width: `${(done / items.length) * 100}%` }} /></div>
            <span className="muted">{done}/{items.length}</span>
          </div>
          <div className="subbar">
            <button className="btn small primary" onClick={share}>Partager</button>
            <button className="btn small" onClick={() => setHideChecked((h) => !h)}>{hideChecked ? 'Afficher' : 'Masquer'} cochés</button>
            {done > 0 && <button className="btn small" onClick={uncheckAll}>Décocher</button>}
          </div>

          {groups.map(([aisleName, list]) => {
            const visible = [...list.filter((i) => !isChecked(i)), ...(hideChecked ? [] : list.filter(isChecked))];
            if (!visible.length) return null;
            return (
              <section key={aisleName}>
                <h3 className="section-title">{aisleName}</h3>
                <ul className="card shop-list">
                  {visible.map((it) => (
                    <li key={it.key} className={isChecked(it) ? 'shop-item done' : 'shop-item'}>
                      <label>
                        <input type="checkbox" checked={isChecked(it)} onChange={() => toggle(it.key)} />
                        <span className="grow">
                          <span className="shop-name">{it.name}</span>
                          {it.recipes.length > 0 && <span className="muted shop-from">{it.recipes.join(', ')}</span>}
                        </span>
                        {it.qty && <span className="shop-qty">{it.qty}</span>}
                      </label>
                      {it.extraId && (
                        <button className="icon-btn ghost" aria-label={`Retirer ${it.name}`} onClick={() => removeExtra(it.extraId)}>✕</button>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </>
      )}
    </>
  );
}
