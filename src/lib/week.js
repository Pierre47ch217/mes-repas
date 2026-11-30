// Semaines ISO (lundi = premier jour). Clé au format "2026-W49".

function mondayOf(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = (d.getDay() + 6) % 7; // 0 = lundi
  d.setDate(d.getDate() - day);
  return d;
}

export function weekKey(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day); // jeudi de la semaine
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

export function mondayFromKey(key) {
  const [y, w] = key.split('-W').map(Number);
  const jan4 = new Date(y, 0, 4);
  const monday = mondayOf(jan4);
  monday.setDate(monday.getDate() + (w - 1) * 7);
  return monday;
}

export function shiftWeek(key, delta) {
  const d = mondayFromKey(key);
  d.setDate(d.getDate() + delta * 7);
  return weekKey(d);
}

export function dayDate(key, dayIndex) {
  const d = mondayFromKey(key);
  d.setDate(d.getDate() + dayIndex);
  return d;
}

const fmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });

export function weekLabel(key) {
  const start = mondayFromKey(key);
  const end = dayDate(key, 6);
  return `${fmt.format(start)} – ${fmt.format(end)}`;
}

export function formatDay(date) {
  return fmt.format(date);
}
