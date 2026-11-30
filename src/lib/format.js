// Affichage des quantités "à la française" : 1,5 / 0,25 / 200
export function formatQty(q) {
  if (q === '' || q == null || isNaN(q)) return '';
  const rounded = Math.round(Number(q) * 100) / 100;
  return rounded.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
}

export function parseQty(s) {
  if (s === '' || s == null) return '';
  const n = parseFloat(String(s).replace(',', '.'));
  return isNaN(n) ? '' : n;
}

export function formatIngredient({ name, qty, unit }) {
  const q = formatQty(qty);
  if (!q) return name;
  if (!unit) return `${q} ${name}`;
  const de = /^[aeiouyhâàéèêîïôûœ]/i.test(name) ? 'd’' : 'de ';
  return `${q} ${unit} ${de}${name.charAt(0).toLowerCase()}${name.slice(1)}`;
}
