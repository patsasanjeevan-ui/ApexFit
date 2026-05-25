import { useState, useMemo } from 'react';
import { useLS } from '../hooks/useLS.js';
import './NutritionTracker.css';

const FOODS = [
  /* Proteins */
  { name: 'Boiled Eggs (2)', cal: 150, pro: 12, carb: 2, fat: 10, icon: '🥚', cat: 'Protein' },
  { name: 'Chicken Breast 150g', cal: 165, pro: 31, carb: 0, fat: 4, icon: '🍗', cat: 'Protein' },
  { name: 'Salmon Fillet 150g', cal: 280, pro: 37, carb: 0, fat: 14, icon: '🐟', cat: 'Protein' },
  { name: 'Tuna (canned 100g)', cal: 116, pro: 26, carb: 0, fat: 1, icon: '🐠', cat: 'Protein' },
  { name: 'Paneer 100g', cal: 265, pro: 18, carb: 2, fat: 20, icon: '🧀', cat: 'Protein' },
  { name: 'Greek Yogurt 200g', cal: 130, pro: 17, carb: 9, fat: 1, icon: '🥛', cat: 'Protein' },
  { name: 'Whey Shake (1 scoop)', cal: 120, pro: 24, carb: 5, fat: 1, icon: '🥤', cat: 'Protein' },
  { name: 'Tofu 150g', cal: 115, pro: 12, carb: 3, fat: 7, icon: '🟦', cat: 'Protein' },
  { name: 'Eggs Scrambled (3)', cal: 225, pro: 18, carb: 2, fat: 15, icon: '🍳', cat: 'Protein' },
  { name: 'Chicken Leg 150g', cal: 210, pro: 28, carb: 0, fat: 11, icon: '🍖', cat: 'Protein' },
  { name: 'Mutton Keema 100g', cal: 270, pro: 25, carb: 0, fat: 18, icon: '🥩', cat: 'Protein' },
  { name: 'Pea Protein Shake', cal: 110, pro: 20, carb: 6, fat: 1, icon: '🟢', cat: 'Protein' },
  /* Carbs */
  { name: 'Oats 80g (dry)', cal: 302, pro: 10, carb: 54, fat: 6, icon: '🥣', cat: 'Carbs' },
  { name: 'Brown Rice 150g', cal: 220, pro: 5, carb: 46, fat: 2, icon: '🍚', cat: 'Carbs' },
  { name: 'White Rice 150g', cal: 240, pro: 4, carb: 53, fat: 1, icon: '🍙', cat: 'Carbs' },
  { name: 'Roti (2 medium)', cal: 200, pro: 6, carb: 40, fat: 2, icon: '🫓', cat: 'Carbs' },
  { name: 'Idli (3 pieces)', cal: 180, pro: 5, carb: 36, fat: 1, icon: '🍱', cat: 'Carbs' },
  { name: 'Dosa (1 medium)', cal: 170, pro: 4, carb: 32, fat: 4, icon: '🥞', cat: 'Carbs' },
  { name: 'Poha (1 cup)', cal: 250, pro: 4, carb: 48, fat: 4, icon: '🍲', cat: 'Carbs' },
  { name: 'Banana', cal: 105, pro: 1, carb: 27, fat: 0, icon: '🍌', cat: 'Carbs' },
  { name: 'Sweet Potato 150g', cal: 130, pro: 2, carb: 30, fat: 0, icon: '🍠', cat: 'Carbs' },
  { name: 'Whole Wheat Bread (2)', cal: 160, pro: 6, carb: 30, fat: 2, icon: '🍞', cat: 'Carbs' },
  { name: 'Mango (1 medium)', cal: 135, pro: 1, carb: 35, fat: 1, icon: '🥭', cat: 'Carbs' },
  { name: 'Apple (1 medium)', cal: 95, pro: 0, carb: 25, fat: 0, icon: '🍎', cat: 'Carbs' },
  { name: 'Quinoa 100g cooked', cal: 120, pro: 4, carb: 22, fat: 2, icon: '🌾', cat: 'Carbs' },
  /* Fats */
  { name: 'Almonds 30g', cal: 175, pro: 6, carb: 6, fat: 15, icon: '🌰', cat: 'Fats' },
  { name: 'Peanut Butter 2tbsp', cal: 190, pro: 8, carb: 6, fat: 16, icon: '🥜', cat: 'Fats' },
  { name: 'Avocado (half)', cal: 160, pro: 2, carb: 9, fat: 15, icon: '🥑', cat: 'Fats' },
  { name: 'Cashews 30g', cal: 165, pro: 5, carb: 9, fat: 13, icon: '🫘', cat: 'Fats' },
  { name: 'Walnuts 30g', cal: 196, pro: 5, carb: 4, fat: 20, icon: '🌰', cat: 'Fats' },
  { name: 'Ghee 1tbsp', cal: 112, pro: 0, carb: 0, fat: 13, icon: '🧈', cat: 'Fats' },
  { name: 'Chia Seeds 2tbsp', cal: 120, pro: 4, carb: 12, fat: 8, icon: '⚫', cat: 'Fats' },
  /* Indian */
  { name: 'Dal (1 cup cooked)', cal: 180, pro: 12, carb: 30, fat: 1, icon: '🫘', cat: 'Indian' },
  { name: 'Rajma (1 cup)', cal: 210, pro: 13, carb: 37, fat: 1, icon: '🫘', cat: 'Indian' },
  { name: 'Chole (1 cup)', cal: 270, pro: 14, carb: 45, fat: 4, icon: '🫘', cat: 'Indian' },
  { name: 'Palak Paneer (1 bowl)', cal: 320, pro: 16, carb: 10, fat: 22, icon: '🥬', cat: 'Indian' },
  { name: 'Sambar (1 bowl)', cal: 130, pro: 7, carb: 20, fat: 2, icon: '🍲', cat: 'Indian' },
  { name: 'Egg Bhurji (2 eggs)', cal: 200, pro: 14, carb: 4, fat: 14, icon: '🍳', cat: 'Indian' },
  { name: 'Moong Dal Chilla (2)', cal: 180, pro: 10, carb: 26, fat: 3, icon: '🥞', cat: 'Indian' },
  { name: 'Sprouts (1 cup)', cal: 80, pro: 6, carb: 14, fat: 0, icon: '🌱', cat: 'Indian' },
  { name: 'Biryani (1 plate)', cal: 520, pro: 22, carb: 72, fat: 14, icon: '🍛', cat: 'Indian' },
  /* Snacks */
  { name: 'Protein Bar', cal: 200, pro: 20, carb: 22, fat: 6, icon: '🍫', cat: 'Snacks' },
  { name: 'Banana Protein Shake', cal: 280, pro: 25, carb: 32, fat: 3, icon: '🥤', cat: 'Snacks' },
  { name: 'Roasted Chana 50g', cal: 180, pro: 10, carb: 30, fat: 3, icon: '🌰', cat: 'Snacks' },
  { name: 'Dark Chocolate 30g', cal: 170, pro: 2, carb: 13, fat: 12, icon: '🍫', cat: 'Snacks' },
  { name: 'Milk (250ml)', cal: 150, pro: 8, carb: 12, fat: 8, icon: '🥛', cat: 'Snacks' },
  { name: 'Orange (1 medium)', cal: 62, pro: 1, carb: 15, fat: 0, icon: '🍊', cat: 'Snacks' },
  { name: 'Watermelon (2 cups)', cal: 80, pro: 2, carb: 20, fat: 0, icon: '🍉', cat: 'Snacks' },
  { name: 'Green Tea (0 cal)', cal: 0, pro: 0, carb: 0, fat: 0, icon: '🍵', cat: 'Snacks' },
  { name: 'Creatine (5g)', cal: 0, pro: 0, carb: 0, fat: 0, icon: '🧪', cat: 'Snacks' },
];

const FOOD_CATS = ['All', 'Protein', 'Carbs', 'Fats', 'Indian', 'Snacks'];
const MEALS = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Pre-Workout', 'Post-Workout'];
const MEAL_ICONS = { Breakfast: '☀️', Lunch: '🌤️', Dinner: '🌙', Snack: '🍎', 'Pre-Workout': '⚡', 'Post-Workout': '💪' };
const GOALS = { cal: 2200, pro: 150, carb: 250, fat: 70, water: 8 };

const MACROS = [
  { key: 'cal', lbl: 'Calories', icon: '🔥', color: 'var(--red)', max: GOALS.cal, unit: 'kcal' },
  { key: 'pro', lbl: 'Protein', icon: '💪', color: 'var(--brand)', max: GOALS.pro, unit: 'g' },
  { key: 'carb', lbl: 'Carbs', icon: '🌾', color: 'var(--amber)', max: GOALS.carb, unit: 'g' },
  { key: 'fat', lbl: 'Fats', icon: '🧈', color: 'var(--blue)', max: GOALS.fat, unit: 'g' },
];

/* ── Star Rating component ── */
function StarRating({ value, onChange, size = 'md' }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="nt-star-pick">
      {[1, 2, 3, 4, 5].map(s => (
        <button
          key={s}
          className={`nt-star-btn${(hover || value) >= s ? ' lit' : ''}`}
          onMouseEnter={() => setHover(s)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(s)}
          style={{ fontSize: size === 'lg' ? '2rem' : '1.5rem' }}
          type="button"
        >
          ★
        </button>
      ))}
    </div>
  );
}

export default function NutritionTracker() {
  const today = new Date().toISOString().split('T')[0];
  const [nutrition, setNutrition] = useLS('fw_nutrition', { log: [], water: {}, reviews: [] });
  const [selected, setSelected] = useState(null);
  const [qty, setQty] = useState(1);
  const [meal, setMeal] = useState('Breakfast');
  const [toast, setToast] = useState('');
  const [tab, setTab] = useState('log');
  const [foodCat, setFoodCat] = useState('All');
  const [search, setSearch] = useState('');

  // Review state
  const [revRating, setRevRating] = useState(0);
  const [revText, setRevText] = useState('');
  const [revFood, setRevFood] = useState('');

  const showT = msg => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const todayLog = useMemo(() => (nutrition.log || []).filter(l => l.date === today), [nutrition, today]);
  const water = ((nutrition.water || {})[today]) || 0;
  const reviews = nutrition.reviews || [];

  const totals = useMemo(() => todayLog.reduce((a, l) => ({
    cal: a.cal + (l.cal || 0),
    pro: a.pro + (l.pro || 0),
    carb: a.carb + (l.carb || 0),
    fat: a.fat + (l.fat || 0),
  }), { cal: 0, pro: 0, carb: 0, fat: 0 }), [todayLog]);

  const filteredFoods = useMemo(() => FOODS.filter(f =>
    (foodCat === 'All' || f.cat === foodCat) &&
    f.name.toLowerCase().includes(search.toLowerCase())
  ), [foodCat, search]);

  const addFood = () => {
    if (!selected) { showT('⚠️ Select a food first'); return; }
    const q = Math.max(0.1, parseFloat(qty) || 1);
    const entry = {
      ...selected,
      cal: Math.round(selected.cal * q),
      pro: Math.round(selected.pro * q),
      carb: Math.round(selected.carb * q),
      fat: Math.round(selected.fat * q),
      qty: q, meal, date: today, id: Date.now(),
    };
    setNutrition(n => ({ ...n, log: [...(n.log || []), entry] }));
    // Earn coins
    try {
      const w = JSON.parse(localStorage.getItem('fw_wallet') || '{"balance":0,"coins":0}');
      w.coins = (Number(w.coins) || 0) + 2;
      localStorage.setItem('fw_wallet', JSON.stringify(w));
    } catch (error) {
      console.error(error);
    }
    showT(`✅ ${selected.name} added! +2 ApexCoins 🪙`);
    setSelected(null);
    setQty(1);
  };

  const deleteItem = id => {
    setNutrition(n => ({ ...n, log: (n.log || []).filter(l => l.id !== id) }));
    showT('🗑 Removed from log');
  };

  const setWaterGlass = g => {
    setNutrition(n => ({ ...n, water: { ...(n.water || {}), [today]: g } }));
  };

  const addReview = () => {
    if (!revRating) { showT('⚠️ Please select a star rating'); return; }
    if (!revText.trim()) { showT('⚠️ Please write your review'); return; }
    const rev = {
      id: Date.now(), rating: revRating, text: revText.trim(),
      food: revFood.trim() || 'General Nutrition',
      date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      user: localStorage.getItem('ax_user') || 'You',
    };
    setNutrition(n => ({ ...n, reviews: [rev, ...(n.reviews || [])] }));
    setRevRating(0); setRevText(''); setRevFood('');
    showT('✅ Review submitted!');
  };

  // Group today's log by meal
  const grouped = useMemo(() => {
    const map = {};
    todayLog.forEach(l => {
      if (!map[l.meal]) map[l.meal] = [];
      map[l.meal].push(l);
    });
    return map;
  }, [todayLog]);

  return (
    <div className="page fade-up">
      <div className={`toast${toast ? ' show' : ''}`}>{toast}</div>

      {/* Header */}
      <div className="ph">
        <div>
          <div className="ph-title">Nutrition Tracker</div>
          <div className="ph-sub">{FOODS.length} foods · Track macros · Monitor hydration</div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="pill pill-green">🥗 {todayLog.length} meals today</span>
          <span className="pill pill-red">🔥 {totals.cal} kcal</span>
          <span className="pill pill-blue">💧 {water}/{GOALS.water} glasses</span>
        </div>
      </div>

      {/* ── Macro Summary ── */}
      <div className="nt-macro-grid">
        {MACROS.map(m => {
          const pct = Math.min(100, Math.round((totals[m.key] / m.max) * 100));
          return (
            <div className="nt-macro-card" key={m.key}>
              <div className="nt-macro-top">
                <span className="nt-macro-icon">{m.icon}</span>
                <span className="nt-macro-pct" style={{ color: m.color }}>{pct}%</span>
              </div>
              <div className="nt-macro-val" style={{ color: m.color }}>
                {totals[m.key]}<small style={{ fontSize: '0.55em', color: 'var(--text-3)', fontWeight: 500 }}>{m.unit}</small>
              </div>
              <div className="nt-macro-label">{m.lbl} · {totals[m.key]}/{m.max}</div>
              <div className="nt-macro-bar">
                <div className="nt-macro-fill" style={{ width: pct + '%', background: m.color }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Tabs ── */}
      <div className="tabs" style={{ marginBottom: 28 }}>
        <button className={`tab-btn${tab === 'log' ? ' on' : ''}`} onClick={() => setTab('log')}>➕ Log Food</button>
        <button className={`tab-btn${tab === 'today' ? ' on' : ''}`} onClick={() => setTab('today')}>📋 Today's Log ({todayLog.length})</button>
        <button className={`tab-btn${tab === 'water' ? ' on' : ''}`} onClick={() => setTab('water')}>💧 Hydration ({water}/{GOALS.water})</button>
        <button className={`tab-btn${tab === 'reviews' ? ' on' : ''}`} onClick={() => setTab('reviews')}>⭐ Reviews ({reviews.length})</button>
      </div>

      {/* ════════ LOG FOOD ════════ */}
      {tab === 'log' && (
        <div className="g2" style={{ gap: 24, alignItems: 'start' }}>
          {/* Food Selector */}
          <div className="card nt-food-panel">
            <div className="card-head">
              <span className="card-title">Select Food</span>
              <span className="pill pill-muted">{filteredFoods.length} items</span>
            </div>

            {/* Search */}
            <div className="search">
              <span className="search-icon">🔍</span>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search foods…"
              />
              {search && (
                <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', padding: '4px 6px', borderRadius: '50%' }}>✕</button>
              )}
            </div>

            {/* Category filter */}
            <div className="nt-cat-row">
              {FOOD_CATS.map(c => (
                <button
                  key={c}
                  className={`nt-cat-chip${foodCat === c ? ' active' : ''}`}
                  onClick={() => setFoodCat(c)}
                >
                  {c === 'Protein' ? '💪' : c === 'Carbs' ? '🌾' : c === 'Fats' ? '🥑' : c === 'Indian' ? '🍛' : c === 'Snacks' ? '🍎' : '🏪'}
                  {c}
                </button>
              ))}
            </div>

            {/* Food Grid */}
            {filteredFoods.length === 0 ? (
              <div className="empty" style={{ padding: '30px 20px' }}>
                <div className="ico">🔍</div>
                <h3>No foods found</h3>
                <p>Try a different search or category</p>
              </div>
            ) : (
              <div className="nt-foods-grid">
                {filteredFoods.map((f, i) => (
                  <button
                    key={i}
                    className={`nt-food-btn${selected?.name === f.name ? ' on' : ''}`}
                    onClick={() => setSelected(selected?.name === f.name ? null : f)}
                  >
                    <div className="nt-food-name">{f.icon} {f.name}</div>
                    <div className="nt-food-meta">
                      <span className="nt-food-cal">{f.cal} kcal</span>
                      <span className="nt-food-pro">{f.pro}g P</span>
                      <span className="nt-food-cat-tag">{f.cat}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Log Entry */}
          <div className="nt-log-panel">
            {/* Selected Preview */}
            <div className="card">
              <div className="card-head">
                <span className="card-title">Log Entry</span>
                {selected && (
                  <button className="btn btn-ghost btn-sm" onClick={() => setSelected(null)}>✕ Clear</button>
                )}
              </div>

              {selected ? (
                <>
                  <div className="nt-selected-card">
                    <span className="nt-sel-icon">{selected.icon}</span>
                    <div>
                      <div className="nt-sel-name">{selected.name}</div>
                      <div className="nt-sel-macros">
                        <span className="nt-sel-m" style={{ color: 'var(--red)' }}>🔥 {Math.round(selected.cal * qty)} kcal</span>
                        <span className="nt-sel-m" style={{ color: 'var(--brand)' }}>💪 {Math.round(selected.pro * qty)}g P</span>
                        <span className="nt-sel-m" style={{ color: 'var(--amber)' }}>🌾 {Math.round(selected.carb * qty)}g C</span>
                        <span className="nt-sel-m" style={{ color: 'var(--blue)' }}>🧈 {Math.round(selected.fat * qty)}g F</span>
                      </div>
                    </div>
                  </div>

                  {/* Quantity */}
                  <div style={{ marginBottom: 16 }}>
                    <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 10 }}>
                      Quantity (servings)
                    </label>
                    <div className="nt-qty-row">
                      <button className="nt-qty-btn" onClick={() => setQty(q => Math.max(0.5, parseFloat(q) - 0.5))}>−</button>
                      <input
                        type="number"
                        value={qty}
                        min={0.1}
                        step={0.5}
                        onChange={e => setQty(parseFloat(e.target.value) || 1)}
                        className="nt-qty-input"
                      />
                      <button className="nt-qty-btn" onClick={() => setQty(q => parseFloat(q) + 0.5)}>＋</button>
                      <span className="nt-qty-label">servings</span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="empty" style={{ padding: '24px 16px' }}>
                  <div className="ico">🥗</div>
                  <h3>No food selected</h3>
                  <p>Pick a food from the list to log it</p>
                </div>
              )}
            </div>

            {/* Meal Selector */}
            <div className="card">
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
                Meal Type
              </div>
              <div className="nt-meal-grid">
                {MEALS.map(m => (
                  <button
                    key={m}
                    className={`nt-meal-btn${meal === m ? ' active' : ''}`}
                    onClick={() => setMeal(m)}
                  >
                    <span className="nt-meal-icon">{MEAL_ICONS[m]}</span>
                    <span>{m}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Add Button */}
            <button className="nt-add-btn" onClick={addFood} disabled={!selected}>
              {selected ? `✅ Add ${selected.name} to ${meal}` : '⚠️ Select a food first'}
            </button>
          </div>
        </div>
      )}

      {/* ════════ TODAY'S LOG ════════ */}
      {tab === 'today' && (
        <div>
          {todayLog.length === 0 ? (
            <div className="empty">
              <div className="ico">📋</div>
              <h3>Nothing logged today</h3>
              <p>Go to Log Food tab to track your meals</p>
              <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={() => setTab('log')}>Log Food →</button>
            </div>
          ) : (
            <>
              {/* Daily summary bar */}
              <div className="card" style={{ marginBottom: 20, display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontFamily: 'var(--serif)', fontWeight: 700, fontSize: '1rem' }}>Daily Summary</span>
                {[
                  { l: 'Calories', v: `${totals.cal} kcal`, c: 'var(--red)' },
                  { l: 'Protein', v: `${totals.pro}g`, c: 'var(--brand)' },
                  { l: 'Carbs', v: `${totals.carb}g`, c: 'var(--amber)' },
                  { l: 'Fat', v: `${totals.fat}g`, c: 'var(--blue)' },
                ].map((s, i) => (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '8px 14px', background: 'var(--bg-raised)', borderRadius: 'var(--r)', border: '1px solid var(--line)' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-3)', fontWeight: 700, textTransform: 'uppercase' }}>{s.l}</span>
                    <span style={{ fontFamily: 'var(--mono)', fontWeight: 800, fontSize: '1rem', color: s.c }}>{s.v}</span>
                  </div>
                ))}
              </div>

              {/* Log by meal */}
              {Object.entries(grouped).map(([mealName, items]) => (
                <div key={mealName} style={{ marginBottom: 20 }}>
                  <div className="nt-meal-header">
                    <span className="nt-meal-header-name">{MEAL_ICONS[mealName]} {mealName}</span>
                    <span className="nt-meal-header-cal">{items.reduce((a, i) => a + i.cal, 0)} kcal · {items.length} items</span>
                  </div>
                  <div className="nt-log-list">
                    {items.map((l, i) => (
                      <div key={l.id || i} className="nt-log-row">
                        <span className="nt-log-ico">{l.icon}</span>
                        <div className="nt-log-info">
                          <div className="nt-log-name">{l.name}</div>
                          <div className="nt-log-meta">
                            ×{l.qty} &nbsp;·&nbsp; <strong>{l.cal} kcal</strong> · {l.pro}g P · {l.carb}g C · {l.fat}g F
                          </div>
                        </div>
                        <span className="nt-log-cal">{l.cal} kcal</span>
                        <button className="nt-log-del" onClick={() => deleteItem(l.id)} title="Remove">🗑</button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      )}

      {/* ════════ WATER ════════ */}
      {tab === 'water' && (
        <div className="nt-water-section">
          <div className="nt-water-hero">
            <span className="nt-water-icon">💧</span>
            <div className="nt-water-count">{water}</div>
            <div className="nt-water-label">glasses of water today</div>
            <div className="nt-water-goal">Goal: {GOALS.water} glasses (2 litres)</div>
            <div className="bar" style={{ width: '100%', maxWidth: 300, zIndex: 1 }}>
              <div className="bar-fill" style={{ width: `${Math.min(100, (water / GOALS.water) * 100)}%`, background: 'var(--blue)' }} />
            </div>
            <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--blue)', zIndex: 1 }}>
              {water >= GOALS.water ? '🎉 Daily goal reached!' : `${GOALS.water - water} more to reach goal`}
            </div>
          </div>

          <div className="card" style={{ textAlign: 'center' }}>
            <div className="card-title" style={{ marginBottom: 20 }}>Click to log glasses</div>
            <div className="nt-water-glasses">
              {Array.from({ length: GOALS.water }, (_, i) => (
                <button
                  key={i}
                  className={`nt-glass-btn${i < water ? ' filled' : ''}`}
                  onClick={() => setWaterGlass(i < water ? i : i + 1)}
                  title={`Glass ${i + 1}`}
                >
                  {i < water ? '💧' : '🫙'}
                </button>
              ))}
            </div>
            <div className="nt-water-actions" style={{ marginTop: 20 }}>
              <button className="nt-water-btn" onClick={() => setWaterGlass(Math.min(GOALS.water, water + 1))} disabled={water >= GOALS.water}>
                + Add Glass
              </button>
              <button className="nt-water-btn remove" onClick={() => setWaterGlass(Math.max(0, water - 1))} disabled={water <= 0}>
                − Remove
              </button>
              <button className="nt-water-btn remove" onClick={() => setWaterGlass(0)} disabled={water <= 0}>
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════ REVIEWS ════════ */}
      {tab === 'reviews' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Write Review */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 18 }}>⭐ Write a Review</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="input-group">
                <label>Food / Meal (optional)</label>
                <input
                  type="text"
                  value={revFood}
                  onChange={e => setRevFood(e.target.value)}
                  placeholder="e.g. Chicken Breast, Oats, Whey Shake…"
                />
              </div>

              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 10 }}>
                  Your Rating
                </label>
                <StarRating value={revRating} onChange={setRevRating} size="lg" />
              </div>

              <div className="input-group">
                <label>Your Review</label>
                <textarea
                  value={revText}
                  onChange={e => setRevText(e.target.value)}
                  placeholder="Share your experience with this food or meal plan…"
                  rows={4}
                />
              </div>

              <button
                className="btn btn-primary btn-lg"
                style={{ alignSelf: 'flex-start' }}
                onClick={addReview}
                disabled={!revRating || !revText.trim()}
              >
                ⭐ Submit Review
              </button>
            </div>
          </div>

          {/* Reviews List */}
          {reviews.length === 0 ? (
            <div className="empty">
              <div className="ico">⭐</div>
              <h3>No reviews yet</h3>
              <p>Be the first to review your meals and nutrition!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="card-title" style={{ marginBottom: 4 }}>All Reviews ({reviews.length})</div>
              {reviews.map((r, i) => (
                <div key={r.id || i} className="card" style={{ gap: 12, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{
                        width: 38, height: 38, borderRadius: '50%',
                        background: 'var(--brand-dim)', border: '1px solid var(--brand-border)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontFamily: 'var(--serif)', fontWeight: 800, color: 'var(--brand-soft)', fontSize: '0.9rem'
                      }}>
                        {(r.user || 'Y').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{r.user || 'You'}</div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-3)' }}>{r.date}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 2 }}>
                      {[1, 2, 3, 4, 5].map(s => (
                        <span key={s} style={{ color: s <= r.rating ? 'var(--amber)' : 'var(--text-3)', fontSize: '1.1rem' }}>★</span>
                      ))}
                    </div>
                  </div>
                  {r.food && (
                    <span className="pill pill-green" style={{ alignSelf: 'flex-start' }}>🥗 {r.food}</span>
                  )}
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-2)', lineHeight: 1.6 }}>{r.text}</p>
                  <button
                    style={{ alignSelf: 'flex-end', background: 'none', border: 'none', color: 'var(--text-3)', fontSize: '0.8rem', cursor: 'pointer', padding: '3px 8px' }}
                    onClick={() => {
                      setNutrition(n => ({ ...n, reviews: (n.reviews || []).filter(rv => rv.id !== r.id) }));
                      showT('Review deleted');
                    }}
                  >
                    🗑 Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
