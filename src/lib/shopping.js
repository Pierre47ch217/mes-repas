import { AISLES } from './constants.js';
import { formatQty } from './format.js';
import { weekLabel } from './week.js';

export const normName = (s) =>
  s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[’']/g, ' ').replace(/\s+/g, ' ').trim();

// Unités convertibles : on additionne dans l'unité de base.
const CONVERT = {
  g: ['mass', 1], kg: ['mass', 1000],
  ml: ['vol', 1], cl: ['vol', 10], dl: ['vol', 100], l: ['vol', 1000],
};
// Unités qu'on achète à l'unité : on arrondit au supérieur.
const WHOLE = new Set(['', 'boîte', 'sachet', 'botte', 'gousse', 'tranche', 'paquet', 'pot', 'pièce']);

function family(unit) {
  const u = (unit || '').trim().toLowerCase();
  if (CONVERT[u]) return { fam: CONVERT[u][0], factor: CONVERT[u][1], unit: u };
  return { fam: `u:${u}`, factor: 1, unit: u };
}

function displayQty(total, fam, unit) {
  if (total == null) return '';
  if (fam === 'mass') return total >= 1000 ? `${formatQty(total / 1000)} kg` : `${formatQty(Math.round(total))} g`;
  if (fam === 'vol') {
    if (total >= 1000) return `${formatQty(total / 1000)} l`;
    if (total % 10 === 0 || total >= 100) return `${formatQty(total / 10)} cl`;
    return `${formatQty(total)} ml`;
  }
  const q = WHOLE.has(unit) ? Math.ceil(total - 1e-9) : total;
  if (!unit) return formatQty(q);
  const plural = q >= 2 && WHOLE.has(unit) && !unit.endsWith('s') ? 's' : '';
  return `${formatQty(q)} ${unit}${plural}`;
}

/** Construit la liste à partir du planning d'une semaine. */
export function buildList(plan, recipes) {
  const byId = Object.fromEntries(recipes.map((r) => [r.id, r]));
  const items = new Map();

  for (const slot of Object.values(plan || {})) {
    const r = byId[slot.recipeId];
    if (!r) continue;
    const ratio = (slot.servings || r.servings) / (r.servings || 1);
    for (const ing of r.ingredients) {
      if (!ing.name) continue;
      const { fam, factor, unit } = family(ing.unit);
      const key = `${normName(ing.name)}|${fam}`;
      let it = items.get(key);
      if (!it) {
        it = { key, name: ing.name, aisle: ing.aisle || 'Autre', fam, unit, total: null, recipes: new Set() };
        items.set(key, it);
      }
      if (ing.qty !== '' && ing.qty != null) it.total = (it.total || 0) + Number(ing.qty) * ratio * factor;
      it.recipes.add(r.name);
    }
  }

  return [...items.values()].map((it) => ({
    key: it.key,
    name: it.name,
    aisle: it.aisle,
    qty: displayQty(it.total, it.fam, it.unit),
    recipes: [...it.recipes],
  }));
}

/** Regroupe par rayon, dans l'ordre du magasin. */
export function groupByAisle(items) {
  const groups = new Map(AISLES.map((a) => [a, []]));
  for (const it of items) {
    if (!groups.has(it.aisle)) groups.set(it.aisle, []);
    groups.get(it.aisle).push(it);
  }
  return [...groups.entries()]
    .filter(([, list]) => list.length)
    .map(([aisle, list]) => [aisle, list.sort((a, b) => a.name.localeCompare(b.name, 'fr'))]);
}

export function toText(week, groups, isChecked) {
  const lines = [`🛒 Courses – ${weekLabel(week)}`];
  for (const [aisle, list] of groups) {
    const todo = list.filter((it) => !isChecked(it));
    if (!todo.length) continue;
    lines.push('', aisle.toUpperCase());
    for (const it of todo) lines.push(`☐ ${it.name}${it.qty ? ` : ${it.qty}` : ''}`);
  }
  return lines.join('\n');
}
