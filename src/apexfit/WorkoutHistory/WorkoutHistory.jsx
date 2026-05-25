import { useState, useMemo } from 'react';
import { useLS } from '../hooks/useLS.js';
import './WorkoutHistory.css';

const CAT_COLOR  = { Strength: 'var(--brand)', Cardio: 'var(--red)', Core: 'var(--blue)' };
const CAT_BG     = { Strength: 'var(--brand-dim)', Cardio: 'var(--red-bg)', Core: 'var(--blue-bg)' };
const CAT_BORDER = { Strength: 'var(--brand-border)', Cardio: 'var(--red-line)', Core: 'var(--blue-line)' };
const CAT_ICON   = { Strength: '⚡', Cardio: '🔥', Core: '💪' };
const CATS = ['All', 'Strength', 'Cardio', 'Core'];

function ConfirmDialog({ msg, onOk, onCancel }) {
  return (
    <div className="wh-confirm-overlay" onClick={onCancel}>
      <div className="wh-confirm-box" onClick={e => e.stopPropagation()}>
        <div className="wh-confirm-icon">🗑️</div>
        <p className="wh-confirm-msg">{msg}</p>
        <div className="wh-confirm-btns">
          <button className="wh-btn wh-btn-cancel" onClick={onCancel}>Cancel</button>
          <button className="wh-btn wh-btn-delete" onClick={onOk}>Delete</button>
        </div>
      </div>
    </div>
  );
}

export default function WorkoutHistory() {
  const [history, setHistory] = useLS('fw_history', []);
  const [filter, setFilter]   = useState('All');
  const [search, setSearch]   = useState('');
  const [toast, setToast]     = useState('');
  const [confirmAll, setConfirmAll]   = useState(false);
  const [confirmItem, setConfirmItem] = useState(null);
  const [expandedDate, setExpandedDate] = useState(null);

  const showT = msg => { setToast(msg); setTimeout(() => setToast(''), 2600); };

  const filtered = useMemo(() =>
    history.filter(h =>
      (filter === 'All' || h.cat === filter) &&
      (h.name || h.exercise || '').toLowerCase().includes(search.toLowerCase())
    ), [history, filter, search]);

  const grouped = useMemo(() => {
    const map = {};
    filtered.forEach(item => {
      const date = item.date ? item.date.split('T')[0] : 'Unknown';
      if (!map[date]) map[date] = [];
      map[date].push({ ...item, _origIdx: history.indexOf(item) });
    });
    return Object.entries(map).sort(([a], [b]) => b.localeCompare(a));
  }, [filtered, history]);

  const chartData = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - 6 + i);
      return d.toISOString().split('T')[0];
    });
    return days.map(d => ({
      date: d,
      label: new Date(d + 'T12:00:00').toLocaleDateString('en-IN', { weekday: 'short' }),
      count: history.filter(h => h.date?.startsWith(d)).length,
      cal:   history.filter(h => h.date?.startsWith(d)).reduce((a, h) => a + (h.cal || 0), 0),
    }));
  }, [history]);

  const maxCal    = Math.max(...chartData.map(d => d.cal), 1);
  const today     = useMemo(() => new Date().toISOString().split('T')[0], []);
  // eslint-disable-next-line react-hooks/purity
  const nowMs     = useMemo(() => Date.now(), []);
  const totalCal  = history.reduce((a, h) => a + (h.cal || 0), 0);
  const totalSets = history.reduce((a, h) => a + (parseInt(h.sets) || 0), 0);
  const thisWeek  = history.filter(h => (nowMs - new Date(h.date)) < 7 * 86400000).length;
  const todayCount= history.filter(h => h.date?.startsWith(today)).length;

  const bestDay = useMemo(() => {
    if (!history.length) return null;
    const byDay = {};
    history.forEach(h => {
      const d = h.date?.split('T')[0] || 'Unknown';
      byDay[d] = (byDay[d] || 0) + (h.cal || 0);
    });
    const best = Object.entries(byDay).sort(([,a],[,b])=>b-a)[0];
    return best ? { date: best[0], cal: best[1] } : null;
  }, [history]);

  const deleteItem = (origIdx) => {
    setHistory(h => h.filter((_, i) => i !== origIdx));
    setConfirmItem(null);
    showT('🗑️ Exercise removed');
  };
  const deleteAll = () => {
    setHistory([]);
    setConfirmAll(false);
    showT('🗑️ History cleared');
  };

  return (
    <div className="page wh-page fade-up">

      {confirmAll && (
        <ConfirmDialog msg="Delete all workout history? This cannot be undone." onOk={deleteAll} onCancel={() => setConfirmAll(false)} />
      )}
      {confirmItem !== null && (
        <ConfirmDialog msg="Remove this exercise from history?" onOk={() => deleteItem(confirmItem)} onCancel={() => setConfirmItem(null)} />
      )}

      {/* ── Page Header ── */}
      <div className="wh-page-header">
        <div className="wh-header-content">
          <div className="wh-header-icon">📊</div>
          <div>
            <h1 className="wh-page-title">Workout History</h1>
            <p className="wh-page-sub">
              {history.length === 0
                ? 'Start logging workouts to track your progress'
                : `${history.length} session${history.length !== 1 ? 's' : ''} logged · Keep pushing!`}
            </p>
          </div>
        </div>
        {history.length > 0 && (
          <button className="wh-clear-btn" onClick={() => setConfirmAll(true)}>
            🗑️ Clear All
          </button>
        )}
      </div>

      {/* ── Stats Row ── */}
      <div className="wh-stats-row">
        {[
          { icon:'⚡', val:history.length,        label:'Total Sessions',  color:'var(--brand)',  bg:'var(--brand-dim)',  border:'var(--brand-border)' },
          { icon:'🔥', val:`${totalCal}`,          label:'Total kcal Burned', color:'var(--red)',  bg:'var(--red-bg)',    border:'var(--red-line)' },
          { icon:'📅', val:thisWeek,               label:'This Week',       color:'var(--green)',  bg:'var(--green-bg)',  border:'var(--green-line)' },
          { icon:'🏆', val:todayCount,             label:'Today',           color:'var(--amber)',  bg:'var(--amber-bg)',  border:'var(--amber-line)' },
          { icon:'💪', val:totalSets,              label:'Total Sets',      color:'var(--blue)',   bg:'var(--blue-bg)',   border:'var(--blue-line)' },
          { icon:'🌟', val:bestDay?`${bestDay.cal} kcal`:'–', label:'Best Day',  color:'var(--purple)', bg:'var(--purple-bg)', border:'var(--purple-line)' },
        ].map((s,i)=>(
          <div className="wh-stat" key={i} style={{'--sc':s.color,'--sb':s.bg,'--sbd':s.border}}>
            <div className="wh-stat-ico">{s.icon}</div>
            <div className="wh-stat-val">{s.val}</div>
            <div className="wh-stat-lbl">{s.label}</div>
          </div>
        ))}
      </div>

      {/* ── Weekly Chart ── */}
      {history.length > 0 && (
        <div className="wh-chart-card">
          <div className="wh-chart-header">
            <div>
              <div className="wh-chart-title">Weekly Activity</div>
              <div className="wh-chart-sub">Calories burned over the last 7 days</div>
            </div>
            <span className="wh-chart-badge">Last 7 Days</span>
          </div>
          <div className="wh-chart">
            {chartData.map((d, i) => {
              const isToday = d.date === today;
              const pct = (d.cal / maxCal) * 100;
              return (
                <div className="wh-bar-col" key={i}>
                  {d.cal > 0 && <div className="wh-bar-val">{d.cal}</div>}
                  {d.cal === 0 && <div className="wh-bar-val" />}
                  <div className="wh-bar-track">
                    <div
                      className={`wh-bar${isToday ? ' today' : ''}`}
                      style={{
                        height: `${Math.max(pct, d.cal > 0 ? 5 : 0)}%`,
                        opacity: d.cal === 0 ? 0.15 : 1,
                      }}
                    />
                  </div>
                  <div className={`wh-bar-lbl${isToday ? ' today' : ''}`}>
                    {d.label}
                    {isToday && <span className="wh-today-dot-small"/>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Controls ── */}
      <div className="wh-controls">
        <div className="wh-search-wrap">
          <svg className="wh-search-ico" width="15" height="15" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clipRule="evenodd"/>
          </svg>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search exercises…"
            className="wh-search-input"
          />
          {search && <button className="wh-search-clear" onClick={() => setSearch('')}>✕</button>}
        </div>
        <div className="wh-filter-chips">
          {CATS.map(c => (
            <button
              key={c}
              className={`wh-chip${filter === c ? ' on' : ''}`}
              style={filter === c && c !== 'All' ? { '--wc': CAT_COLOR[c], '--wcb': CAT_BG[c], '--wcbd': CAT_BORDER[c] } : {}}
              onClick={() => setFilter(c)}
            >
              {c !== 'All' && <span>{CAT_ICON[c]}</span>} {c}
            </button>
          ))}
        </div>
        {filtered.length > 0 && (
          <span className="wh-count-badge">{filtered.length} result{filtered.length !== 1 ? 's' : ''}</span>
        )}
      </div>

      {/* ── Timeline ── */}
      {grouped.length === 0 ? (
        <div className="wh-empty-state">
          <div className="wh-empty-icon">📋</div>
          <h3 className="wh-empty-title">No workouts found</h3>
          <p className="wh-empty-sub">
            {history.length === 0
              ? 'Log exercises in the Fitness Tracker to build your history here.'
              : 'No results match your current filter — try a different search.'}
          </p>
        </div>
      ) : (
        <div className="wh-timeline">
          {grouped.map(([date, items]) => {
            const dayTotal  = items.reduce((a, h) => a + (h.cal || 0), 0);
            const daySets   = items.reduce((a, h) => a + (parseInt(h.sets) || 0), 0);
            const isToday   = date === today;
            const label     = isToday
              ? 'Today'
              : new Date(date + 'T12:00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

            // Dominant category
            const catCount = {};
            items.forEach(it => { const c=it.cat||'Strength'; catCount[c]=(catCount[c]||0)+1; });
            const domCat = Object.entries(catCount).sort(([,a],[,b])=>b-a)[0]?.[0]||'Strength';

            return (
              <div className={`wh-day-card${isToday?' today':''}`} key={date}>
                {/* Day header */}
                <div className="wh-day-header" onClick={() => setExpandedDate(expandedDate===date?null:date)}>
                  <div className="wh-day-left">
                    <div className="wh-day-icon" style={{background:CAT_BG[domCat],color:CAT_COLOR[domCat],border:`1.5px solid ${CAT_BORDER[domCat]}`}}>
                      {isToday ? '📍' : CAT_ICON[domCat]}
                    </div>
                    <div>
                      <div className="wh-day-label">
                        {isToday && <span className="wh-live-dot"/>}
                        {label}
                      </div>
                      <div className="wh-day-meta">
                        {items.length} exercise{items.length!==1?'s':''} &nbsp;·&nbsp;
                        🔥 {dayTotal} kcal &nbsp;·&nbsp;
                        💪 {daySets} sets
                      </div>
                    </div>
                  </div>
                  <div className="wh-day-right">
                    <div className="wh-day-cal-badge">{dayTotal} kcal</div>
                    <button
                      className="wh-day-del-btn"
                      onClick={e => {
                        e.stopPropagation();
                        if (window.confirm(`Delete all ${items.length} session(s) from ${label}?`)) {
                          const idxSet = new Set(items.map(i => i._origIdx));
                          setHistory(h => h.filter((_, idx) => !idxSet.has(idx)));
                          showT(`🗑️ ${items.length} session(s) removed`);
                        }
                      }}
                    >🗑️</button>
                    <span className="wh-expand-arrow">{expandedDate===date?'▲':'▼'}</span>
                  </div>
                </div>

                {/* Items */}
                {expandedDate !== date && (
                  <div className="wh-items">
                    {items.map((item, j) => {
                      const cat = item.cat || 'Strength';
                      return (
                        <div className="wh-item" key={j}>
                          {item.img && (
                            <div className="wh-item-img-container">
                              <img src={item.img} alt={item.name || item.exercise} className="wh-item-img" />
                            </div>
                          )}
                          <div className="wh-item-badge" style={{background:CAT_BG[cat],color:CAT_COLOR[cat],border:`1px solid ${CAT_BORDER[cat]}`}}>
                            {CAT_ICON[cat]}
                          </div>
                          <div className="wh-item-body">
                            <div className="wh-item-name">{item.name || item.exercise}</div>
                            <div className="wh-item-details">
                              {[
                                item.sets  && `${item.sets} sets`,
                                item.reps  && `${item.reps} reps`,
                                item.weight && `${item.weight} kg`,
                                item.notes,
                              ].filter(Boolean).join(' · ')}
                            </div>
                          </div>
                          <div className="wh-item-end">
                            <div className="wh-item-kcal">🔥 {item.cal||0} kcal</div>
                            <span className="wh-item-cat-tag" style={{color:CAT_COLOR[cat],background:CAT_BG[cat],border:`1px solid ${CAT_BORDER[cat]}`}}>
                              {cat}
                            </span>
                          </div>
                          <button className="wh-item-del" onClick={()=>setConfirmItem(item._origIdx)}>✕</button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className={`toast${toast?' show':''}`}>{toast}</div>
    </div>
  );
}
