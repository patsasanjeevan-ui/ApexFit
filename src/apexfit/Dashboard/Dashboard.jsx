import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { userKey } from '../utils/userKeys.js';
import './Dashboard.css';

const TIPS = [
  'Drink 500ml of water first thing every morning to jumpstart your metabolism.',
  'Progressive overload — add 2.5kg or 1 extra rep each week — is the key to strength gains.',
  'Sleep 7–9 hours. Growth hormone peaks during deep sleep, not in the gym.',
  'Eat protein within 30–45 minutes post-workout to maximise muscle protein synthesis.',
  'HIIT for 20 minutes burns as many calories as 45 minutes of steady-state cardio.',
  '5 minutes of mobility work daily prevents 80% of training injuries.',
  'Compound lifts build more total muscle than isolation moves.',
];

const MOTIVATIONAL = [
  { text: 'No excuses. No shortcuts.', sub: 'Just results.' },
  { text: 'Your only competition', sub: 'is who you were yesterday.' },
  { text: 'Champions are built', sub: 'in the hours no one sees.' },
  { text: 'Pain is temporary.', sub: 'Glory is forever.' },
];

export default function Dashboard() {
  const nav = useNavigate();
  const user = localStorage.getItem('ax_user') || 'Athlete';
  const isDemo = localStorage.getItem('ax_demo') === 'yes';
  const [now, setNow] = useState(new Date());
  const [tip, setTip] = useState(0);
  const [quote] = useState(() => MOTIVATIONAL[Math.floor(Math.random() * MOTIVATIONAL.length)]);
  const [privateMode, setPrivateMode] = useState(() => {
    return localStorage.getItem('ax_private_mode') === 'true';
  });

  // Use per-user keys (same as WalletPage uses via useLS)
  const workouts  = JSON.parse(localStorage.getItem(userKey('fw_history'))   || '[]');
  const wallet    = JSON.parse(localStorage.getItem(userKey('fw_wallet'))    || '{"balance":0,"coins":0}');
  const nutrition = JSON.parse(localStorage.getItem(userKey('fw_nutrition')) || '{"log":[]}');
  const orders    = JSON.parse(localStorage.getItem(userKey('fw_orders'))    || '[]');

  const today = useMemo(() => new Date().toISOString().split('T')[0], []);
  // eslint-disable-next-line react-hooks/purity
  const weekBoundary = useMemo(() => Date.now() - 7 * 86400000, []);
  const todayW   = workouts.filter(w => w.date?.startsWith(today)).length;
  const totalCal = (nutrition.log||[]).filter(l => l.date === today).reduce((a, l) => a + (l.cal || 0), 0);
  const totalPro = (nutrition.log||[]).filter(l => l.date === today).reduce((a, l) => a + (l.pro || 0), 0);
  const weekW    = workouts.filter(w => new Date(w.date).getTime() >= weekBoundary).length;
  const activeOrd= orders.filter(o=>o.status!=='Delivered').length;
  const water    = (JSON.parse(localStorage.getItem(userKey('fw_nutrition'))||'{}').water||{})[today]||0;

  const walletBal   = isDemo ? 0 : (wallet.balance||0);
  const walletCoins = isDemo ? 0 : (wallet.coins||0);

  const togglePrivate = () => {
    const next = !privateMode;
    setPrivateMode(next);
    localStorage.setItem('ax_private_mode', String(next));
  };

  const maskBal = (val) => privateMode ? '••••••' : `₹${val.toLocaleString('en-IN')}`;
  const maskCoins = (val) => privateMode ? '•••• coins' : `${val} coins`;

  useEffect(() => {
    const t = setInterval(() => { setNow(new Date()); setTip(i=>(i+1)%TIPS.length); }, 5000);
    return () => clearInterval(t);
  }, []);

  const greeting = () => { const h=now.getHours(); return h<12?'Good morning':h<17?'Good afternoon':'Good evening'; };

  const QUICK_ACTIONS = [
    { label:'Start Workout',  icon:'⚡', route:'/fitness',   color:'var(--brand)',  bg:'var(--brand-dim)' },
    { label:'Log Meal',       icon:'🥗', route:'/nutrition', color:'var(--green)',  bg:'var(--green-bg)' },
    { label:'Visit Store',    icon:'🛍️', route:'/shop',      color:'var(--blue)',   bg:'var(--blue-bg)' },
    { label:'Open Wallet',    icon:'👜', route:'/wallet',    color:'var(--amber)',  bg:'var(--amber-bg)' },
    { label:'View Cart',      icon:'🛒', route:'/cart',      color:'var(--purple)', bg:'var(--purple-bg)' },
    { label:'My Orders',      icon:'📦', route:'/orders',    color:'var(--teal)',   bg:'var(--teal-bg)' },
  ];

  const GOALS = [
    { label:'Calories',  val:totalCal,  max:2000, color:'var(--red)',   unit:'kcal' },
    { label:'Protein',   val:totalPro,  max:150,  color:'var(--brand)', unit:'g' },
    { label:'Workouts',  val:todayW,    max:3,    color:'var(--green)', unit:'sessions' },
    { label:'Hydration', val:water,     max:8,    color:'var(--blue)',  unit:'glasses' },
  ];

  return (
    <div className="page db-page fade-up">

      {isDemo && (
        <div className="db-demo-banner">
          ⚠️ <strong>Demo Mode Active</strong> — Browsing as Demo Athlete · Wallet locked at ₹0
          <a onClick={e=>{e.preventDefault();localStorage.removeItem('ax_auth');localStorage.removeItem('ax_demo');window.location.href='/login';}} href="/login">
            Create free account →
          </a>
        </div>
      )}

      {/* Top Hero Row */}
      <div className="db-hero">
        <div className="db-hero-left">
          <div className="db-greeting-label">{greeting()},</div>
          <h1 className="db-hero-name">{user} <span className="db-wave">👋</span></h1>
          <div className="db-hero-meta">
            <span className="db-date-badge">
              📅 {now.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}
            </span>
            <span className="db-time-badge">
              🕐 {now.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}
            </span>
            {weekW > 0 && <span className="db-streak-badge">🔥 {weekW} sessions this week</span>}
          </div>
        </div>
        <div className="db-hero-right">
          <div className="db-motivational">
            <div className="db-mq-label">Daily Motivation</div>
            <div className="db-mq-text">{quote.text}</div>
            <div className="db-mq-sub">{quote.sub}</div>
          </div>
        </div>
      </div>

      {/* Stats Grid — 4 cols */}
      <div className="db-stats-grid">
        {[
          { label:"Today's Sessions", val:todayW,                                    unit:'workouts',          icon:'⚡', color:'var(--brand)',  bg:'var(--brand-dim)',  border:'var(--brand-border)' },
          { label:'Calories Logged',  val:totalCal,                                  unit:'kcal today',        icon:'🔥', color:'var(--red)',    bg:'var(--red-bg)',     border:'var(--red-line)' },
          { label:'This Week',        val:weekW,                                     unit:'sessions',          icon:'📈', color:'var(--green)',  bg:'var(--green-bg)',   border:'var(--green-line)' },
          { label:'Wallet Balance',   val:isDemo?'₹0':maskBal(walletBal),            unit:isDemo?'demo':maskCoins(walletCoins), icon:'👜', color:'var(--amber)', bg:'var(--amber-bg)', border:'var(--amber-line)' },
        ].map((s,i)=>(
          <div className="db-stat-card" key={i} style={{'--sc':s.color,'--sb':s.bg,'--sbd':s.border}}>
            <div className="db-stat-icon">{s.icon}</div>
            <div className="db-stat-val">{s.val}</div>
            <div className="db-stat-label">{s.label}</div>
            <div className="db-stat-unit">{s.unit}</div>
            <div className="db-stat-glow"/>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="db-section-head">
        <span className="db-section-title">Quick Actions</span>
      </div>
      <div className="db-actions-grid">
        {QUICK_ACTIONS.map((a,i)=>(
          <button key={i} className="db-action-card" style={{'--ac':a.color,'--ab':a.bg}} onClick={()=>nav(a.route)}>
            <div className="db-ac-icon">{a.icon}</div>
            <span className="db-ac-label">{a.label}</span>
            <span className="db-ac-arrow">→</span>
          </button>
        ))}
      </div>

      {/* Middle 3-col */}
      <div className="db-mid-grid">

        {/* Daily Goals */}
        <div className="db-card db-goals-card">
          <div className="db-card-head">
            <span className="db-card-title">Daily Goals</span>
            <span className="db-pill">{today}</span>
          </div>
          <div className="db-goals">
            {GOALS.map((g,i)=>{
              const pct = Math.min(100, Math.round((g.val/g.max)*100));
              return (
                <div className="db-goal" key={i}>
                  <div className="db-goal-row">
                    <span className="db-goal-label">{g.label}</span>
                    <span className="db-goal-val" style={{color:g.color}}>{g.val}<small> / {g.max} {g.unit}</small></span>
                  </div>
                  <div className="db-bar">
                    <div className="db-bar-fill" style={{width:pct+'%',background:g.color}}/>
                  </div>
                  <div className="db-goal-pct" style={{color:g.color}}>{pct}%</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Workouts */}
        <div className="db-card db-workouts-card">
          <div className="db-card-head">
            <span className="db-card-title">Recent Workouts</span>
            <button className="db-ghost-btn" onClick={()=>nav('/history')}>View all →</button>
          </div>
          {workouts.length===0 ? (
            <div className="db-empty">
              <div className="db-empty-icon">⚡</div>
              <div className="db-empty-title">No sessions yet</div>
              <div className="db-empty-sub">Log your first workout to see it here</div>
              <button className="db-start-btn" onClick={()=>nav('/fitness')}>Start Training →</button>
            </div>
          ) : (
            <div className="db-wlist">
              {workouts.slice(0,5).map((w,i)=>(
                <div className="db-wrow" key={i}>
                  <div className="db-wdot">⚡</div>
                  <div className="db-winfo">
                    <span className="db-wname">{w.name||w.exercise}</span>
                    <span className="db-wmeta">{w.sets} sets · {w.reps} reps · {w.cal} kcal</span>
                  </div>
                  <span className="db-wdate">{new Date(w.date).toLocaleDateString('en-IN',{day:'numeric',month:'short'})}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tip card */}
        <div className="db-card db-tip-side">
          <div className="db-card-head">
            <span className="db-card-title">💡 Pro Tip</span>
          </div>
          <div className="db-tip-body" key={tip}>
            <p>{TIPS[tip]}</p>
          </div>
          <div className="db-tip-dots">
            {TIPS.map((_,i)=><div key={i} className={`db-tip-dot ${i===tip?'on':''}`}/>)}
          </div>
          <div className="db-quick-links">
            <div className="db-ql-title">Quick Links</div>
            {[
              { l:'Workout History', r:'/history', i:'📊' },
              { l:'Nutrition Log',   r:'/nutrition', i:'🥗' },
              { l:'My Wishlist',     r:'/wishlist', i:'❤️' },
            ].map((ql,i)=>(
              <button key={i} className="db-ql-item" onClick={()=>nav(ql.r)}>
                <span>{ql.i}</span> {ql.l} <span className="db-ql-arrow">→</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Wallet Banner */}
      <div className="db-wallet-banner" onClick={()=>nav('/wallet')}>
        <div className="db-wb-glow-1"/>
        <div className="db-wb-glow-2"/>
        <div className="db-wb-left">
          <div className="db-wb-icon">👜</div>
          <div>
            <div className="db-wb-title">ApexFit Wallet</div>
            <div className="db-wb-sub">Top up · Earn cashback · Scratch &amp; Win rewards</div>
          </div>
        </div>
        <div className="db-wb-center">
          <div className="db-wb-bal">
            <div className="db-wb-lbl">Balance</div>
            <div className="db-wb-amt">{isDemo ? '₹0' : maskBal(walletBal)}</div>
          </div>
          <div className="db-wb-divider"/>
          <div className="db-wb-coins">
            <div className="db-wb-lbl">Coins</div>
            <div className="db-wb-coin-val">🪙 {isDemo ? '0 ApexCoins' : (privateMode ? '•••• ApexCoins' : `${walletCoins} ApexCoins`)}</div>
          </div>
        </div>
        <div className="db-wb-right">
          <button
            className={`db-private-btn${privateMode ? ' active' : ''}`}
            onClick={e => { e.stopPropagation(); togglePrivate(); }}
            title={privateMode ? 'Show Balance' : 'Hide Balance (Private Mode)'}
          >
            {privateMode ? '🔒 Hidden' : '👁 Visible'}
          </button>
          {activeOrd>0 && (
            <div className="db-orders-chip" onClick={e=>{e.stopPropagation();nav('/orders');}}>
              📦 {activeOrd} active order{activeOrd>1?'s':''}
            </div>
          )}
          <button className="db-wb-cta" onClick={e=>{e.stopPropagation();nav('/wallet');}}>Open Wallet →</button>
        </div>
      </div>

    </div>
  );
}
