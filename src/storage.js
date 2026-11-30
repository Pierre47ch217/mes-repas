// Toute la persistance passe par ce module (localStorage).
import { sampleRecipes } from './lib/samples.js';

const KEY = 'mes-repas.v1';

export function emptyState() {
  return { recipes: sampleRecipes(), plans: {}, shopping: {} };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyState();
    const data = JSON.parse(raw);
    return { recipes: data.recipes || [], plans: data.plans || {}, shopping: data.shopping || {} };
  } catch {
    return emptyState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Sauvegarde impossible', e);
  }
}
