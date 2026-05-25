import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLS } from '../hooks/useLS.js';
import { useTheme } from '../context/useTheme.js';
import './Profile.css';

const BADGES = [
  { icon: '⚡', name: 'First Rep', desc: 'Log first workout', key: 'workouts', thr: 1 },
  { icon: '🔥', name: 'Week Warrior', desc: '7 workouts in a week', key: 'weekWo', thr: 7 },
  { icon: '💪', name: 'Iron Will', desc: '50 total workouts', key: 'workouts', thr: 50 },
  { icon: '🥗', name: 'Clean Eater', desc: 'Log 10 meals', key: 'meals', thr: 10 },
  { icon: '💧', name: 'Hydrated', desc: '8 glasses/day 5 times', key: 'water', thr: 5 },
  { icon: '🛒', name: 'Gear Head', desc: 'First purchase', key: 'orders', thr: 1 },
  { icon: '💳', name: 'Wallet Pro', desc: 'Top up wallet', key: 'topup', thr: 1 },
  { icon: '🪙', name: 'Coin Collector', desc: 'Earn 100 ApexCoins', key: 'coins', thr: 100 },
  { icon: '🏆', name: 'Elite Athlete', desc: '100 total workouts', key: 'workouts', thr: 100 },
  { icon: '🎯', name: 'Goal Crusher', desc: 'Hit all daily goals 5x', key: 'goals', thr: 5 },
  { icon: '🌟', name: 'Apex Legend', desc: '500 total workouts', key: 'workouts', thr: 500 },
  { icon: '🚀', name: 'Rocket Fuel', desc: 'Burn 10,000 kcal total', key: 'kcal', thr: 10000 },
];

const FITNESS_GOALS = ['Build Muscle', 'Lose Fat', 'Improve Endurance', 'Increase Strength', 'Stay Active', 'Athletic Performance'];
const GOAL_ICONS = {
  'Build Muscle': '💪', 'Lose Fat': '🔥', 'Improve Endurance': '🏃',
  'Increase Strength': '🏋️', 'Stay Active': '⚡', 'Athletic Performance': '🏆',
};

/* ── Delete Account Modal ── */
function DeleteAccountModal({ onConfirm, onClose }) {
  const [typed, setTyped] = useState('');
  const ready = typed.trim().toLowerCase() === 'delete my account';
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal pr-del-modal" onClick={e => e.stopPropagation()}>
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <div style={{ fontSize: '3rem', marginBottom: 12 }}>⚠️</div>
          <div style={{ fontFamily: 'var(--serif)', fontSize: '1.3rem', fontWeight: 800, marginBottom: 8 }}>
            Delete Account
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-2)', lineHeight: 1.6 }}>
            This will permanently delete your account and all associated data. This action <strong>cannot be undone</strong>.
          </p>
        </div>

        <div className="pr-del-warning">
          <div className="pr-del-warning-title">The following will be permanently deleted:</div>
          {[
            'All workout history and fitness data',
            'Wallet balance and transaction history',
            'Orders and purchase history',
            'Profile, achievements, and badges',
            'All preferences and settings',
          ].map((item, i) => (
            <div key={i} className="pr-del-warning-item">
              <span style={{ color: 'var(--red)', fontSize: '0.9rem', flexShrink: 0 }}>✕</span>
              <span>{item}</span>
            </div>
          ))}
        </div>

        <div className="input-group" style={{ marginBottom: 20 }}>
          <label>Type <strong style={{ color: 'var(--red)' }}>delete my account</strong> to confirm</label>
          <input
            type="text"
            value={typed}
            onChange={e => setTyped(e.target.value)}
            placeholder="delete my account"
            style={{ borderColor: ready ? 'var(--green)' : 'var(--red-line)' }}
            autoFocus
          />
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn"
            style={{
              flex: 1, justifyContent: 'center',
              background: ready ? 'var(--red)' : 'var(--red-bg)',
              color: ready ? 'white' : 'var(--red)',
              border: '1px solid var(--red-line)',
              opacity: ready ? 1 : 0.7,
              cursor: ready ? 'pointer' : 'not-allowed',
            }}
            disabled={!ready}
            onClick={onConfirm}
          >
            🗑️ Delete Forever
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Star Rating ── */
function StarRating({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div style={{ display: 'flex', gap: 4 }}>
      {[1, 2, 3, 4, 5].map(s => (
        <button
          key={s}
          type="button"
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: '1.8rem', padding: '2px',
            color: (hover || value) >= s ? 'var(--amber)' : 'var(--text-3)',
            transition: 'all 0.14s var(--ease-spring)',
            transform: (hover || value) >= s ? 'scale(1.15)' : 'scale(1)',
          }}
          onMouseEnter={() => setHover(s)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(s)}
        >★</button>
      ))}
    </div>
  );
}

export default function Profile() {
  const nav = useNavigate();
  const { theme, toggle } = useTheme();
  const isDemo = localStorage.getItem('ax_demo') === 'yes';
  const user = localStorage.getItem('ax_user') || 'Athlete';

  const [history] = useLS('fw_history', []);
  const [nutrition] = useLS('fw_nutrition', { log: [], water: {}, reviews: [] });
  const [orders] = useLS('fw_orders', []);
  const [wallet] = useLS('fw_wallet', { balance: 0, coins: 0 });
  const [profile, setProfile] = useLS('fw_profile', {
    name: user, handle: '@athlete', email: '', age: '', weight: '',
    height: '', goal: 'Build Muscle', level: 'Intermediate',
  });

  const [toast, setToast] = useState('');
  const [privateMode] = useState(() => localStorage.getItem('ax_private_mode') === 'true');

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(profile);
  const [showDelModal, setShowDelModal] = useState(false);
  const [activeTab, setActiveTab] = useState('info');

  // Review state
  const [revRating, setRevRating] = useState(0);
  const [revText, setRevText] = useState('');
  const [revCategory, setRevCategory] = useState('App Experience');
  const [reviews, setReviews] = useLS('pr_reviews', []);

  const showT = msg => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  /* ── Computed Stats ── */
  const totalWorkouts = history.length;
  const totalCal = history.reduce((a, h) => a + (h.cal || 0), 0);
  const totalMeals = (nutrition.log || []).length;
  const totalOrders = orders.length;
  // eslint-disable-next-line react-hooks/purity
  const weeklyWorkouts = useMemo(() => { const nowMs = Date.now(); return history.filter(h => (nowMs - new Date(h.date)) < 7 * 86400000).length; }, [history]);
  const coinsBalance = Number(wallet.coins) || 0;
  const walletBalance = Number(wallet.balance) || 0;
  const levelNum = Math.floor(totalWorkouts / 10) + 1;
  const levelExp = Math.min(100, (totalWorkouts % 10) * 10);

  const badgeData = {
    workouts: totalWorkouts, weekWo: weeklyWorkouts,
    meals: totalMeals, orders: totalOrders,
    coins: coinsBalance, topup: walletBalance > 0 ? 1 : 0,
    water: 0, goals: 0, kcal: totalCal,
  };
  const earned = b => (badgeData[b.key] || 0) >= b.thr;
  const earnedCount = BADGES.filter(earned).length;

  /* ── Save Profile ── */
  const save = () => {
    if (!draft.name?.trim()) { showT('⚠️ Name cannot be empty'); return; }
    if (draft.phone) {
      const ph = draft.phone.replace(/\D/g, '');
      if (ph.length !== 10 || !/^[6-9]/.test(ph)) { showT('⚠️ Phone must be 10 digits starting with 6-9'); return; }
    }
    setProfile(draft);
    localStorage.setItem('ax_user', draft.name.trim());
    // Update in ax_accounts
    try {
      const accounts = JSON.parse(localStorage.getItem('ax_accounts') || '[]');
      const myEmail = profile.email || draft.email;
      const idx = accounts.findIndex(a => a.email === myEmail || a.name === user);
      if (idx >= 0) { accounts[idx] = { ...accounts[idx], name: draft.name, email: draft.email, mission: draft.goal }; }
      localStorage.setItem('ax_accounts', JSON.stringify(accounts));
    } catch (error) { console.error(error); }
    setEditing(false);
    showT('✅ Profile updated!');
  };

  /* ── Delete Account ── */
  const handleDeleteAccount = () => {
    try {
      const accounts = JSON.parse(localStorage.getItem('ax_accounts') || '[]');
      const myEmail = profile.email;
      localStorage.setItem('ax_accounts', JSON.stringify(accounts.filter(a => a.email !== myEmail)));
    } catch (error) { console.error(error); }
    ['ax_auth', 'ax_demo', 'ax_user', 'fw_profile', 'fw_wallet', 'fw_txns', 'fw_cart',
      'fw_wishlist', 'fw_orders', 'fw_history', 'fw_nutrition', 'fw_scratch_used',
      'ax_wallet_pin', 'pr_reviews'].forEach(k => localStorage.removeItem(k));
    nav('/login');
  };

  /* ── Sign Out ── */
  const signOut = () => {
    localStorage.removeItem('ax_auth');
    localStorage.removeItem('ax_demo');
    nav('/login');
  };

  /* ── Submit Review ── */
  const submitReview = () => {
    if (!revRating) { showT('⚠️ Please select a star rating'); return; }
    if (!revText.trim()) { showT('⚠️ Please write your review'); return; }
    const rev = {
      id: Date.now(), rating: revRating, text: revText.trim(),
      category: revCategory, user: profile.name || user,
      date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    };
    setReviews(r => [rev, ...(r || [])]);
    setRevRating(0); setRevText('');
    showT('✅ Review submitted!');
  };

  const setD = k => e => setDraft(d => ({ ...d, [k]: e.target.value }));

  const TABS = [
    { id: 'info', label: 'Profile' },
    { id: 'stats', label: 'Stats' },
    { id: 'badges', label: `Badges (${earnedCount})` },
    { id: 'reviews', label: 'Reviews' },
    { id: 'settings', label: 'Settings' },
  ];

  return (
    <div className="page pr-page fade-up">
      <div className={`toast${toast ? ' show' : ''}`}>{toast}</div>

      {showDelModal && (
        <DeleteAccountModal onConfirm={handleDeleteAccount} onClose={() => setShowDelModal(false)} />
      )}

      {/* ── Header ── */}
      <div className="ph">
        <div>
          <div className="ph-title">Profile</div>
          <div className="ph-sub">Manage your account · achievements · settings</div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-secondary btn-sm" onClick={toggle}>
            {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
          </button>
          <button className="btn btn-danger btn-sm" onClick={signOut}>
            🚪 Sign Out
          </button>
        </div>
      </div>

      {isDemo && (
        <div className="pr-demo-alert">
          ⚠️ <strong>Demo Mode:</strong> Profile is read-only. Create a real account to edit your profile and use all features.
          <button className="btn btn-sm btn-primary" onClick={signOut} style={{ marginLeft: 'auto', flexShrink: 0 }}>
            Create Account →
          </button>
        </div>
      )}

      {/* ── Hero Card ── */}
      <div className="pr-hero">
        <div className="pr-avatar-wrap">
          <div className="pr-avatar">{(profile.name || user).charAt(0).toUpperCase()}</div>
          <div className="pr-level-badge">Lv.{levelNum}</div>
        </div>

        <div className="pr-hero-info">
          <div className="pr-hero-name">{profile.name || user}</div>
          <div className="pr-hero-handle-row">
            <span className="pr-handle">{profile.handle || '@athlete'}</span>
            {profile.goal && <span className="pill pill-brand">{GOAL_ICONS[profile.goal] || '🎯'} {profile.goal}</span>}
            <span className="pill pill-blue">{profile.level || 'Intermediate'}</span>
          </div>

          {/* Level progress */}
          <div style={{ maxWidth: 320 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-3)', fontWeight: 600 }}>Level {levelNum} Progress</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-3)', fontFamily: 'var(--mono)', fontWeight: 700 }}>{levelExp}%</span>
            </div>
            <div className="bar">
              <div className="bar-fill" style={{ width: levelExp + '%', background: 'linear-gradient(90deg,var(--brand),var(--purple))' }} />
            </div>
          </div>

          {/* Quick stats row */}
          <div className="pr-hero-stats">
            {[
              { val: totalWorkouts, lbl: 'Workouts', color: 'var(--brand)' },
              { val: `${totalCal} kcal`, lbl: 'Burned', color: 'var(--red)' },
              { val: totalMeals, lbl: 'Meals', color: 'var(--green)' },
              { val: coinsBalance, lbl: 'Coins', color: 'var(--amber)' },
              { val: earnedCount, lbl: 'Badges', color: 'var(--purple)' },
            ].map((s, i) => (
              <div key={i} className="pr-hero-stat">
                <span className="pr-hero-stat-val" style={{ color: s.color }}>{s.val}</span>
                <span className="pr-hero-stat-lbl">{s.lbl}</span>
              </div>
            ))}
          </div>
        </div>

        {!isDemo && (
          !editing
            ? <button className="btn btn-secondary" onClick={() => { setDraft(profile); setEditing(true); setActiveTab('info'); }}>✏️ Edit</button>
            : <button className="btn btn-primary" onClick={save}>💾 Save</button>
        )}
      </div>

      {/* ── Tabs ── */}
      <div className="tabs" style={{ marginBottom: 28 }}>
        {TABS.map(t => (
          <button key={t.id} className={`tab-btn${activeTab === t.id ? ' on' : ''}`} onClick={() => setActiveTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ════════ INFO TAB ════════ */}
      {activeTab === 'info' && (
        <div className="g2" style={{ gap: 20, alignItems: 'start' }}>
          <div className="card">
            <div className="card-head">
              <span className="card-title">Personal Details</span>
              {editing && !isDemo && (
                <button className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>Cancel</button>
              )}
            </div>

            {editing && !isDemo ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="g2" style={{ gap: 12 }}>
                  <div className="input-group"><label>Full Name</label><input value={draft.name} onChange={setD('name')} /></div>
                  <div className="input-group"><label>Handle</label><input value={draft.handle} onChange={setD('handle')} placeholder="@handle" /></div>
                </div>
                <div className="input-group"><label>Email</label><input type="email" value={draft.email} onChange={setD('email')} placeholder="you@example.com" /></div>
                <div className="input-group">
                  <label>Phone Number</label>
                  <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-input)', border: '1px solid var(--line-med)', borderRadius: 'var(--r)', overflow: 'hidden' }}>
                    <span style={{ padding: '12px 12px 12px 16px', fontWeight: 700, color: 'var(--text-2)', fontSize: '0.9rem', borderRight: '1px solid var(--line-low)', background: 'rgba(255,255,255,0.02)', flexShrink: 0 }}>+91</span>
                    <input
                      type="tel" value={draft.phone || ''} maxLength={10}
                      onChange={e => { const d = e.target.value.replace(/\D/g, '').slice(0, 10); setDraft(dd => ({ ...dd, phone: d })); }}
                      placeholder="9876543210"
                      style={{ flex: 1, padding: '12px 16px', background: 'transparent', border: 'none', outline: 'none', color: 'var(--text)', fontFamily: 'var(--sans)', fontSize: '0.9rem' }}
                    />
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-3)', marginTop: 4 }}>10 digits · must start with 6, 7, 8 or 9</div>
                </div>
                <div className="g2" style={{ gap: 12 }}>
                  <div className="input-group"><label>Age (years)</label><input type="number" value={draft.age} onChange={setD('age')} /></div>
                  <div className="input-group"><label>Weight (kg)</label><input type="number" value={draft.weight} onChange={setD('weight')} /></div>
                </div>
                <div className="g2" style={{ gap: 12 }}>
                  <div className="input-group"><label>Height (cm)</label><input type="number" value={draft.height} onChange={setD('height')} /></div>
                  <div className="input-group">
                    <label>Level</label>
                    <select value={draft.level} onChange={setD('level')}>
                      {['Beginner', 'Intermediate', 'Advanced', 'Elite'].map(l => <option key={l}>{l}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
                    Fitness Mission
                  </div>
                  <div className="pr-mission-grid">
                    {FITNESS_GOALS.map(g => (
                      <button
                        key={g}
                        className={`pr-mission-btn${draft.goal === g ? ' active' : ''}`}
                        onClick={() => setDraft(d => ({ ...d, goal: g }))}
                        type="button"
                      >
                        <span style={{ fontSize: '1.4rem' }}>{GOAL_ICONS[g]}</span>
                        <span>{g}</span>
                        {draft.goal === g && <span className="pr-mission-check">✓</span>}
                      </button>
                    ))}
                  </div>
                </div>

                <button className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }} onClick={save}>
                  💾 Save Profile
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {[
                  { l: 'Name', v: profile.name || user },
                  { l: 'Handle', v: profile.handle || '—' },
                  { l: 'Email', v: profile.email || 'Not set' },
                  { l: 'Phone', v: profile.phone ? `+91 ${profile.phone}` : 'Not set' },
                  { l: 'Age', v: profile.age ? `${profile.age} years` : 'Not set' },
                  { l: 'Weight', v: profile.weight ? `${profile.weight} kg` : 'Not set' },
                  { l: 'Height', v: profile.height ? `${profile.height} cm` : 'Not set' },
                  { l: 'Level', v: profile.level || 'Intermediate' },
                ].map((row, i) => (
                  <div key={i} className="pr-detail-row">
                    <span className="pr-detail-lbl">{row.l}</span>
                    <span className="pr-detail-val">{row.v}</span>
                  </div>
                ))}
                <div style={{ marginTop: 14, padding: '14px 16px', background: 'var(--brand-dim)', border: '1px solid var(--brand-border)', borderRadius: 'var(--r-md)', display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: '1.6rem' }}>{GOAL_ICONS[profile.goal] || '🎯'}</span>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--brand-soft)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 2 }}>Fitness Mission</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700 }}>{profile.goal || 'Not set'}</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Wallet card */}
            <div className="card">
              <div className="card-head">
                <span className="card-title">💳 Wallet</span>
                <button className="btn btn-ghost btn-sm" onClick={() => nav('/wallet')}>Open →</button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                <div style={{ textAlign: 'center', padding: '16px 12px', background: 'var(--green-bg)', border: '1px solid var(--green-line)', borderRadius: 'var(--r-md)' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>Balance</div>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: '1.4rem', fontWeight: 900, color: 'var(--green)' }}>
                    {privateMode ? '••••••' : `₹${walletBalance.toLocaleString('en-IN')}`}
                  </div>
                </div>
                <div style={{ textAlign: 'center', padding: '16px 12px', background: 'var(--amber-bg)', border: '1px solid var(--amber-line)', borderRadius: 'var(--r-md)' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>Coins</div>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: '1.4rem', fontWeight: 900, color: 'var(--amber)' }}>🪙 {coinsBalance}</div>
                </div>
              </div>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => nav('/wallet')}>
                Open Wallet →
              </button>
            </div>

            {/* Quick numbers */}
            <div className="card">
              <div className="card-head"><span className="card-title">📊 Quick Stats</span></div>
              {[
                { l: 'Total Orders', v: totalOrders, c: 'var(--blue)' },
                { l: 'Total Workouts', v: totalWorkouts, c: 'var(--brand)' },
                { l: 'Calories Burned', v: `${totalCal.toLocaleString()} kcal`, c: 'var(--red)' },
                { l: 'Meals Logged', v: totalMeals, c: 'var(--green)' },
                { l: 'This Week', v: `${weeklyWorkouts} workouts`, c: 'var(--teal)' },
                { l: 'Badges Earned', v: `${earnedCount} / ${BADGES.length}`, c: 'var(--purple)' },
              ].map((s, i) => (
                <div key={i} className="pr-detail-row">
                  <span className="pr-detail-lbl">{s.l}</span>
                  <span className="pr-detail-val" style={{ color: s.c, fontFamily: 'var(--mono)', fontWeight: 800 }}>{s.v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ════════ STATS TAB ════════ */}
      {activeTab === 'stats' && (
        <div className="g4" style={{ gap: 14, marginBottom: 20 }}>
          {[
            { icon: '⚡', label: 'Workouts', val: totalWorkouts, color: 'var(--brand)', bg: 'var(--brand-dim)', border: 'var(--brand-border)' },
            { icon: '🔥', label: 'Calories Burned', val: `${totalCal.toLocaleString()} kcal`, color: 'var(--red)', bg: 'var(--red-bg)', border: 'var(--red-line)' },
            { icon: '🥗', label: 'Meals Logged', val: totalMeals, color: 'var(--green)', bg: 'var(--green-bg)', border: 'var(--green-line)' },
            { icon: '📦', label: 'Orders', val: totalOrders, color: 'var(--blue)', bg: 'var(--blue-bg)', border: 'var(--blue-line)' },
            { icon: '💳', label: 'Wallet Balance', val: privateMode ? '••••••' : `₹${walletBalance.toLocaleString('en-IN')}`, color: 'var(--teal)', bg: 'var(--teal-bg)', border: 'var(--teal-line)' },
            { icon: '🪙', label: 'ApexCoins', val: coinsBalance, color: 'var(--amber)', bg: 'var(--amber-bg)', border: 'var(--amber-line)' },
            { icon: '📅', label: 'This Week', val: `${weeklyWorkouts} workouts`, color: 'var(--purple)', bg: 'var(--purple-bg)', border: 'var(--purple-line)' },
            { icon: '🏆', label: 'Badges Earned', val: `${earnedCount}/${BADGES.length}`, color: 'var(--cyan)', bg: 'var(--cyan-bg)', border: 'var(--cyan-line)' },
          ].map((s, i) => (
            <div key={i} className="card" style={{ borderColor: s.border, display: 'flex', alignItems: 'center', gap: 14, padding: '18px 20px' }}>
              <div style={{ width: 44, height: 44, borderRadius: 'var(--r)', background: s.bg, color: s.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>
                {s.icon}
              </div>
              <div>
                <div style={{ fontFamily: 'var(--mono)', fontSize: '1.15rem', fontWeight: 900, color: s.color }}>{s.val}</div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-3)', marginTop: 2, fontWeight: 600 }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ════════ BADGES TAB ════════ */}
      {activeTab === 'badges' && (
        <div>
          <div className="card-head" style={{ marginBottom: 20 }}>
            <span className="card-title">🏆 Achievements</span>
            <span className="pill pill-amber">{earnedCount} / {BADGES.length} earned</span>
          </div>
          <div className="pr-badges-grid">
            {BADGES.map((b, i) => {
              const e = earned(b);
              return (
                <div key={i} className={`pr-badge-card${e ? ' earned' : ''}`}>
                  <div className="pr-badge-ico" style={{ opacity: e ? 1 : 0.25, filter: e ? 'none' : 'grayscale(1)' }}>{b.icon}</div>
                  <div className="pr-badge-name" style={{ color: e ? 'var(--text)' : 'var(--text-3)' }}>{b.name}</div>
                  <div className="pr-badge-desc">{b.desc}</div>
                  {e ? (
                    <span className="pill pill-amber" style={{ fontSize: '0.6rem', marginTop: 4 }}>✓ Earned</span>
                  ) : (
                    <span className="pill pill-muted" style={{ fontSize: '0.6rem', marginTop: 4 }}>
                      {badgeData[b.key] || 0}/{b.thr}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ════════ REVIEWS TAB ════════ */}
      {activeTab === 'reviews' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <div className="card-title" style={{ marginBottom: 18 }}>⭐ Write a Review</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="input-group">
                <label>Category</label>
                <select value={revCategory} onChange={e => setRevCategory(e.target.value)}>
                  {['App Experience', 'Fitness Tracking', 'Nutrition Tracker', 'Shop & Products', 'Wallet', 'Overall'].map(c => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 10 }}>
                  Your Rating
                </label>
                <StarRating value={revRating} onChange={setRevRating} />
              </div>
              <div className="input-group">
                <label>Your Review</label>
                <textarea
                  value={revText}
                  onChange={e => setRevText(e.target.value)}
                  placeholder="Share your experience with ApexFit…"
                  rows={4}
                />
              </div>
              <button
                className="btn btn-primary btn-lg"
                style={{ alignSelf: 'flex-start' }}
                onClick={submitReview}
                disabled={!revRating || !revText.trim()}
              >
                ⭐ Submit Review
              </button>
            </div>
          </div>

          {reviews.length === 0 ? (
            <div className="empty">
              <div className="ico">⭐</div>
              <h3>No reviews yet</h3>
              <p>Share your experience with ApexFit!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontFamily: 'var(--serif)', fontSize: '1.1rem', fontWeight: 700 }}>All Reviews ({reviews.length})</div>
              {reviews.map((r, i) => (
                <div key={r.id || i} className="card" style={{ gap: 12, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'var(--brand-dim)', border: '1px solid var(--brand-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--serif)', fontWeight: 900, color: 'var(--brand-soft)', fontSize: '0.9rem' }}>
                        {(r.user || 'Y').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{r.user}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-3)' }}>{r.date}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 2 }}>
                      {[1, 2, 3, 4, 5].map(s => <span key={s} style={{ color: s <= r.rating ? 'var(--amber)' : 'var(--text-3)', fontSize: '1.1rem' }}>★</span>)}
                    </div>
                  </div>
                  <span className="pill pill-purple" style={{ alignSelf: 'flex-start' }}>{r.category}</span>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-2)', lineHeight: 1.6 }}>{r.text}</p>
                  <button
                    style={{ alignSelf: 'flex-end', background: 'none', border: 'none', color: 'var(--text-3)', fontSize: '0.8rem', cursor: 'pointer', padding: '4px 8px', borderRadius: 'var(--r-sm)' }}
                    onClick={() => {
                      setReviews(rv => rv.filter(x => x.id !== r.id));
                      showT('Review deleted');
                    }}
                  >
                    🗑️ Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ════════ SETTINGS TAB ════════ */}
      {activeTab === 'settings' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Theme */}
          <div className="card">
            <div className="card-head"><span className="card-title">⚙️ Preferences</span></div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid var(--line)' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Theme</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-2)', marginTop: 2 }}>Currently: {theme === 'dark' ? '🌙 Dark' : '☀️ Light'}</div>
              </div>
              <button className="btn btn-secondary" onClick={toggle}>
                {theme === 'dark' ? '☀️ Switch to Light' : '🌙 Switch to Dark'}
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Sign Out</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-2)', marginTop: 2 }}>Sign out of your account on this device</div>
              </div>
              <button className="btn btn-secondary" onClick={signOut}>🚪 Sign Out</button>
            </div>
          </div>

          {/* Danger Zone */}
          {!isDemo && (
            <div className="card pr-danger-zone">
              <div style={{ fontFamily: 'var(--serif)', fontSize: '1.05rem', fontWeight: 700, color: 'var(--red)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                ⚠️ Danger Zone
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {/* Clear data */}
                <div className="pr-danger-item">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 3 }}>Clear All Fitness Data</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-2)' }}>Reset history, nutrition logs, transactions — keeps your account and wallet balance</div>
                  </div>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => {
                      ['fw_history', 'fw_nutrition', 'fw_txns', 'fw_orders', 'fw_scratch_used'].forEach(k => localStorage.removeItem(k));
                      showT('✅ Fitness data cleared');
                    }}
                  >
                    Clear Data
                  </button>
                </div>
                {/* Delete account */}
                <div className="pr-danger-item">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 3 }}>Delete Account</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-2)' }}>Permanently delete your account and all associated data — this cannot be undone</div>
                  </div>
                  <button
                    className="btn btn-sm"
                    style={{ background: 'var(--red)', color: 'white', border: 'none' }}
                    onClick={() => setShowDelModal(true)}
                  >
                    Delete Account
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
