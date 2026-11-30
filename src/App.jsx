import { useEffect, useState } from 'react';
import { loadState, saveState } from './storage.js';
import { weekKey } from './lib/week.js';
import PlanningView from './views/PlanningView.jsx';
import RecipesView from './views/RecipesView.jsx';
import ShoppingView from './views/ShoppingView.jsx';
import Toast from './components/Toast.jsx';

const svg = (d) => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
const TABS = [
  { key: 'planning', label: 'Planning', icon: svg(<><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4" /></>) },
  { key: 'recipes', label: 'Recettes', icon: svg(<><path d="M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z" /><path d="M8 9h6M8 13h6" /></>) },
  { key: 'shopping', label: 'Courses', icon: svg(<><path d="M3 4h2l2.5 11h11L21 7H6.5" /><circle cx="9" cy="19.5" r="1.5" /><circle cx="17" cy="19.5" r="1.5" /></>) },
];

export default function App() {
  const [data, setData] = useState(loadState);
  const [tab, setTab] = useState('planning');
  const [week, setWeek] = useState(() => weekKey());

  useEffect(() => saveState(data), [data]);

  const props = { data, setData, week, setWeek };

  return (
    <div className="app">
      <main className="content">
        {tab === 'planning' && <PlanningView {...props} />}
        {tab === 'recipes' && <RecipesView {...props} />}
        {tab === 'shopping' && <ShoppingView {...props} />}
      </main>
      <nav className="tabbar">
        {TABS.map((t) => (
          <button
            key={t.key}
            className={tab === t.key ? 'tab active' : 'tab'}
            onClick={() => setTab(t.key)}
            aria-current={tab === t.key ? 'page' : undefined}
          >
            <span className="tab-icon" aria-hidden>{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
      <Toast />
    </div>
  );
}
