import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './AdminPage.css';

const ADMIN_EMAIL = 'psanjeevan59@gmail.com';
const ADMIN_PASS  = 'Sanju@2008';

/* ── Helpers ── */
function getAccounts() {
  try { return JSON.parse(localStorage.getItem('ax_accounts') || '[]'); } catch { return []; }
}
function getAllOrders() {
  const accounts = getAccounts();
  const all = [];
  accounts.forEach(acc => {
    try {
      const orders = JSON.parse(localStorage.getItem(`fw_orders:${acc.email}`) || '[]');
      orders.forEach(o => all.push({ ...o, userEmail: acc.email, userName: o.userName || acc.name, userPhone: o.userPhone || acc.phone || '' }));
    } catch (error) { console.error(error); }
  });
  return all.sort((a, b) => new Date(b.placedAt || b.date || 0) - new Date(a.placedAt || a.date || 0));
}
function getAllQueries() {
  try { return JSON.parse(localStorage.getItem('ax_support_queries') || '[]'); } catch { return []; }
}
function getAllWallets() {
  const accounts = getAccounts();
  return accounts.map(acc => {
    try {
      const w = JSON.parse(localStorage.getItem(`fw_wallet:${acc.email}`) || '{"balance":0,"coins":0}');
      const txns = JSON.parse(localStorage.getItem(`fw_txns:${acc.email}`) || '[]');
      return { ...acc, balance: w.balance || 0, coins: w.coins || 0, txnCount: txns.length };
    } catch { return { ...acc, balance: 0, coins: 0, txnCount: 0 }; }
  });
}
function fmtDateShort(iso) {
  if (!iso) return '—';
  try { return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); } catch { return iso; }
}
function shippingDateFromNow(days = 5) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}


export default function AdminPage() {
  const nav = useNavigate();

  /* Auth — check stored session OR password login */
  const [loggedIn, setLoggedIn] = useState(() => localStorage.getItem('ax_admin') === 'ok');
  const [email, setEmail]   = useState('');
  const [pass,  setPass]    = useState('');
  const [showP, setShowP]   = useState(false);
  const [err,   setErr]     = useState('');

  const [tab,      setTab]      = useState('overview');
  const [orders,   setOrders]   = useState([]);
  const [queries,  setQueries]  = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [wallets,  setWallets]  = useState([]);
  const [toast,    setToast]    = useState('');
  const [search,   setSearch]   = useState('');

  /* reply state */
  const [replyText, setReplyText] = useState({});
  const [replyOpen, setReplyOpen] = useState({});

  /* order filters */
  const [orderFilter, setOrderFilter] = useState('all');

  /* shipping date modal */
  const [shipModal, setShipModal]       = useState(null); // order object
  const [shipDays,  setShipDays]        = useState(5);

  const showT = msg => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const refresh = useCallback(() => {
    setOrders(getAllOrders());
    setQueries(getAllQueries());
    setAccounts(getAccounts());
    setWallets(getAllWallets());
  }, []);

  useEffect(() => { if (!loggedIn) return; const timer = window.setTimeout(refresh, 0); return () => window.clearTimeout(timer); }, [loggedIn, refresh]);

  /* ── Login ── */
  const login = () => {
    if (email.trim().toLowerCase() !== ADMIN_EMAIL) {
      setErr('Invalid admin credentials. Use the correct admin email.'); return;
    }
    if (pass !== ADMIN_PASS) {
      setErr('Incorrect password. Please try again.'); return;
    }
    localStorage.setItem('ax_admin', 'ok');
    setLoggedIn(true); setErr('');
  };

  const logout = () => {
    localStorage.removeItem('ax_admin');
    setLoggedIn(false); setEmail(''); setPass('');
  };

  /* ── Order Actions ── */
  const acceptOrder = (order) => {
    try {
      const key = `fw_orders:${order.userEmail}`;
      const arr = JSON.parse(localStorage.getItem(key) || '[]');
      const idx = arr.findIndex(o => o.id === order.id);
      if (idx >= 0) {
        arr[idx].status       = 'Confirmed';
        arr[idx].adminAccepted = true;
        arr[idx].confirmedAt   = new Date().toISOString();
        arr[idx].estimatedShip = shippingDateFromNow(shipDays || 5);
      }
      localStorage.setItem(key, JSON.stringify(arr));
      setShipModal(null);
      refresh();
      showT(`✅ Order #${order.id} confirmed · Ships in ${shipDays || 5} days`);
    } catch { showT('Error updating order'); }
  };

  const rejectOrder = (order) => {
    if (!window.confirm(`Reject order #${order.id} for ${order.userName}?`)) return;
    try {
      const key = `fw_orders:${order.userEmail}`;
      const arr = JSON.parse(localStorage.getItem(key) || '[]');
      const idx = arr.findIndex(o => o.id === order.id);
      if (idx >= 0) {
        arr[idx].status        = 'Cancelled';
        arr[idx].adminRejected = true;
        arr[idx].cancelledAt   = new Date().toISOString();
      }
      localStorage.setItem(key, JSON.stringify(arr));
      refresh();
      showT(`❌ Order #${order.id} cancelled`);
    } catch (error) { console.error(error); }
  };

  const updateOrderStatus = (order, status) => {
    try {
      const key = `fw_orders:${order.userEmail}`;
      const arr = JSON.parse(localStorage.getItem(key) || '[]');
      const idx = arr.findIndex(o => o.id === order.id);
      if (idx >= 0) {
        arr[idx].status = status;
        if (status === 'Shipped')   arr[idx].shippedAt   = new Date().toISOString();
        if (status === 'Delivered') arr[idx].deliveredAt = new Date().toISOString();
      }
      localStorage.setItem(key, JSON.stringify(arr));
      refresh();
      showT(`📦 Order marked as "${status}"`);
    } catch (error) { console.error(error); }
  };

  /* ── Support Actions ── */
  const replyQuery = (queryId) => {
    const text = replyText[queryId];
    if (!text?.trim()) { showT('Enter a reply message'); return; }
    try {
      const all = JSON.parse(localStorage.getItem('ax_support_queries') || '[]');
      const idx = all.findIndex(q => q.id === queryId);
      if (idx >= 0) {
        all[idx].status     = 'Resolved';
        all[idx].adminReply = text.trim();
        all[idx].repliedAt  = new Date().toISOString();
      }
      localStorage.setItem('ax_support_queries', JSON.stringify(all));
      setReplyText(r => ({ ...r, [queryId]: '' }));
      setReplyOpen(r => ({ ...r, [queryId]: false }));
      refresh();
      showT('✅ Reply sent — query resolved');
    } catch (error) { console.error(error); }
  };

  const deleteQuery = (queryId) => {
    if (!window.confirm('Delete this support ticket?')) return;
    try {
      const all = JSON.parse(localStorage.getItem('ax_support_queries') || '[]');
      localStorage.setItem('ax_support_queries', JSON.stringify(all.filter(q => q.id !== queryId)));
      refresh();
      showT('🗑️ Ticket deleted');
    } catch (error) { console.error(error); }
  };

  /* ── User Actions ── */
  const deleteAccount = (acc) => {
    if (!window.confirm(`Permanently delete account for ${acc.name} (${acc.email})?\nThis removes all their data.`)) return;
    try {
      const all = JSON.parse(localStorage.getItem('ax_accounts') || '[]');
      localStorage.setItem('ax_accounts', JSON.stringify(all.filter(a => a.email !== acc.email)));
      [`fw_wallet:${acc.email}`, `fw_orders:${acc.email}`, `fw_history:${acc.email}`,
       `fw_nutrition:${acc.email}`, `fw_profile:${acc.email}`, `fw_txns:${acc.email}`,
       `fw_cart:${acc.email}`, `fw_wishlist:${acc.email}`].forEach(k => localStorage.removeItem(k));
      refresh();
      showT(`🗑️ Account deleted: ${acc.name}`);
    } catch (error) { console.error(error); }
  };

  /* ── Wallet Actions ── */
  const creditWallet = (acc, amount) => {
    try {
      const key = `fw_wallet:${acc.email}`;
      const w = JSON.parse(localStorage.getItem(key) || '{"balance":0,"coins":0}');
      w.balance = (w.balance || 0) + amount;
      localStorage.setItem(key, JSON.stringify(w));
      const txnKey = `fw_txns:${acc.email}`;
      const txns = JSON.parse(localStorage.getItem(txnKey) || '[]');
      txns.unshift({ desc: 'Admin Credit', amount, type: 'credit', date: new Date().toISOString() });
      localStorage.setItem(txnKey, JSON.stringify(txns));
      refresh();
      showT(`✅ ₹${amount} credited to ${acc.name}'s wallet`);
    } catch (error) { console.error(error); }
  };

  /* ── Stats ── */
  const pendingOrders  = orders.filter(o => !o.adminAccepted && !o.adminRejected && o.status !== 'Cancelled').length;
  const openQueries    = queries.filter(q => q.status !== 'Resolved').length;
  const totalRevenue   = orders.filter(o => o.status !== 'Cancelled').reduce((s, o) => s + (Number(o.total) || 0), 0);
  const deliveredCount = orders.filter(o => o.status === 'Delivered').length;
  const totalWalletBal = wallets.reduce((s, w) => s + (w.balance || 0), 0);

  /* ── Filtered orders ── */
  const filteredOrders = orders.filter(o => {
    const matchFilter =
      orderFilter === 'all'       ? true :
      orderFilter === 'pending'   ? (!o.adminAccepted && !o.adminRejected && o.status !== 'Cancelled') :
      orderFilter === 'confirmed' ? o.status === 'Confirmed' :
      orderFilter === 'shipped'   ? o.status === 'Shipped' :
      orderFilter === 'delivered' ? o.status === 'Delivered' :
      orderFilter === 'cancelled' ? o.status === 'Cancelled' : true;
    const matchSearch = !search ||
      o.id?.toLowerCase().includes(search.toLowerCase()) ||
      o.userName?.toLowerCase().includes(search.toLowerCase()) ||
      o.userEmail?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const filteredAccounts = accounts.filter(a =>
    !search ||
    a.name?.toLowerCase().includes(search.toLowerCase()) ||
    a.email?.toLowerCase().includes(search.toLowerCase()) ||
    a.phone?.includes(search)
  );

  /* ── Login Screen ── */
  if (!loggedIn) {
    return (
      <div className="adm-login-wrap">
        <div className="adm-login-card">
          <div className="adm-login-logo">
          <img 
                src="/training_section_images/apexfitlogo.png" 
                alt="ApexFit Logo" 
                style={{width: '44px', height: '44px', objectFit: 'contain'}}
              />
          </div>
          <h1 className="adm-login-title">Admin Panel</h1>
          <p className="adm-login-sub">ApexFit Control Centre — Authorised Access Only</p>

          <div className="input-group" style={{marginBottom:14}}>
            <label>Admin Email</label>
            <input
              type="email" value={email} autoFocus
              onChange={e => { setEmail(e.target.value); setErr(''); }}
              placeholder="admin@example.com"
              onKeyDown={e => e.key === 'Enter' && login()}
            />
          </div>
          <div className="input-group" style={{marginBottom:20}}>
            <label>Password</label>
            <div style={{position:'relative'}}>
              <input
                type={showP ? 'text' : 'password'} value={pass}
                onChange={e => { setPass(e.target.value); setErr(''); }}
                placeholder="••••••••"
                onKeyDown={e => e.key === 'Enter' && login()}
                style={{width:'100%',paddingRight:44}}
              />
              <button
                onClick={() => setShowP(v => !v)}
                style={{position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',fontSize:'1rem'}}
              >{showP ? '🙈' : '👁'}</button>
            </div>
          </div>

          {err && <div className="adm-err">⚠️ {err}</div>}

          <button className="btn btn-primary btn-lg" style={{width:'100%',justifyContent:'center'}} onClick={login}>
            🔐 Sign In to Admin Panel
          </button>
          <div style={{textAlign:'center',marginTop:16}}>
            <button className="adm-back-btn" onClick={() => nav('/login')}>← Back to User Login</button>
          </div>
        </div>
      </div>
    );
  }

  const TABS = [
    { id:'overview',  label:'📊 Overview'   },
    { id:'orders',    label:`📦 Orders${pendingOrders > 0 ? ` (${pendingOrders} ⚡)` : ''}` },
    { id:'queries',   label:`💬 Support${openQueries > 0 ? ` (${openQueries} 🔔)` : ''}` },
    { id:'users',     label:`👥 Users (${accounts.length})` },
    { id:'wallets',   label:'💳 Wallets' },
    { id:'analytics', label:'📈 Analytics' },
  ];

  return (
    <div className="adm-page fade-up">
      <div className={`toast${toast ? ' show' : ''}`}>{toast}</div>

      {/* Shipping Modal */}
      {shipModal && (
        <div className="overlay">
          <div className="modal">
            <div className="modal-head">
              <div className="modal-title">✅ Confirm Order</div>
              <button className="modal-x" onClick={() => setShipModal(null)}>✕</button>
            </div>
            <p style={{color:'var(--text-2)',fontSize:'0.9rem',marginBottom:18}}>
              Order <strong>#{shipModal.id}</strong> for <strong>{shipModal.userName}</strong><br/>
              Total: <strong style={{color:'var(--green)'}}>₹{Number(shipModal.total||0).toLocaleString('en-IN')}</strong>
            </p>
            <div className="input-group" style={{marginBottom:20}}>
              <label>Estimated Shipping Days</label>
              <select value={shipDays} onChange={e => setShipDays(Number(e.target.value))}>
                {[1,2,3,4,5,6,7,10,14].map(d => (
                  <option key={d} value={d}>{d} day{d > 1 ? 's' : ''} — Ships by {fmtDateShort(shippingDateFromNow(d))}</option>
                ))}
              </select>
              <div style={{fontSize:'0.78rem',color:'var(--text-3)',marginTop:6}}>
                📅 Estimated delivery: <strong>{fmtDateShort(shippingDateFromNow(shipDays + 3))}</strong>
              </div>
            </div>
            <div style={{display:'flex',gap:10}}>
              <button className="adm-btn-accept" style={{flex:1,justifyContent:'center'}} onClick={() => acceptOrder(shipModal)}>
                ✅ Confirm & Set Shipping Date
              </button>
              <button className="adm-btn-reject" style={{flex:1,justifyContent:'center'}} onClick={() => setShipModal(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="adm-header">
        <div className="adm-header-left">
          <div className="adm-logo">
            <img 
              src="/training_section_images/apexfitlogo.png" 
              alt="ApexFit Logo" 
            />
          </div>
          <div>
            <div className="adm-title">ApexFit Admin Panel</div>
            <div className="adm-subtitle">🔐 {ADMIN_EMAIL} · Full Access</div>
          </div>
        </div>
        <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}>
          {(tab === 'orders' || tab === 'users' || tab === 'queries') && (
            <input
              className="adm-search"
              placeholder={`Search ${tab}…`}
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          )}
          <button className="btn btn-secondary btn-sm" onClick={refresh}>🔄 Refresh</button>
          <button className="btn btn-secondary btn-sm" onClick={() => nav('/dashboard')}>← App</button>
          <button className="btn btn-danger btn-sm" onClick={logout}>🚪 Logout</button>
        </div>
      </div>

      {/* Tabs */}
      <div className="adm-tabs">
        {TABS.map(t => (
          <button key={t.id} className={`adm-tab${tab === t.id ? ' on' : ''}`} onClick={() => { setTab(t.id); setSearch(''); }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ═══════════ OVERVIEW ═══════════ */}
      {tab === 'overview' && (
        <div className="adm-section">
          <div className="adm-stats-grid">
            <div className="adm-stat" onClick={() => setTab('users')} style={{'--ac':'var(--brand)','--ab':'var(--brand-dim)','--abn':'var(--brand-border)',cursor:'pointer'}}>
              <div className="adm-stat-icon">👥</div>
              <div className="adm-stat-val">{accounts.length}</div>
              <div className="adm-stat-lbl">Total Users</div>
            </div>
            <div className="adm-stat" onClick={() => setTab('orders')} style={{'--ac':'var(--blue)','--ab':'var(--blue-bg)','--abn':'var(--blue-line)',cursor:'pointer'}}>
              <div className="adm-stat-icon">📦</div>
              <div className="adm-stat-val">{orders.length}</div>
              <div className="adm-stat-lbl">Total Orders</div>
            </div>
            <div className="adm-stat" onClick={() => { setTab('orders'); setOrderFilter('pending'); }} style={{'--ac':'var(--amber)','--ab':'var(--amber-bg)','--abn':'var(--amber-line)',cursor:'pointer'}}>
              <div className="adm-stat-icon">⏳</div>
              <div className="adm-stat-val">{pendingOrders}</div>
              <div className="adm-stat-lbl">Pending Orders</div>
            </div>
            <div className="adm-stat" onClick={() => setTab('queries')} style={{'--ac':'var(--purple)','--ab':'var(--purple-bg)','--abn':'var(--purple-line)',cursor:'pointer'}}>
              <div className="adm-stat-icon">💬</div>
              <div className="adm-stat-val">{openQueries}</div>
              <div className="adm-stat-lbl">Open Queries</div>
            </div>
            <div className="adm-stat" style={{'--ac':'var(--green)','--ab':'var(--green-bg)','--abn':'var(--green-line)'}}>
              <div className="adm-stat-icon">💰</div>
              <div className="adm-stat-val">₹{totalRevenue.toLocaleString('en-IN')}</div>
              <div className="adm-stat-lbl">Total Revenue</div>
            </div>
            <div className="adm-stat" onClick={() => { setTab('orders'); setOrderFilter('delivered'); }} style={{'--ac':'var(--teal)','--ab':'var(--teal-bg)','--abn':'var(--teal-line)',cursor:'pointer'}}>
              <div className="adm-stat-icon">📬</div>
              <div className="adm-stat-val">{deliveredCount}</div>
              <div className="adm-stat-lbl">Delivered</div>
            </div>
            <div className="adm-stat" onClick={() => setTab('wallets')} style={{'--ac':'var(--cyan)','--ab':'var(--cyan-bg)','--abn':'var(--cyan-line)',cursor:'pointer'}}>
              <div className="adm-stat-icon">💳</div>
              <div className="adm-stat-val">₹{totalWalletBal.toLocaleString('en-IN')}</div>
              <div className="adm-stat-lbl">Total Wallet Funds</div>
            </div>
            <div className="adm-stat" style={{'--ac':'var(--red)','--ab':'var(--red-bg)','--abn':'var(--red-line)'}}>
              <div className="adm-stat-icon">🎫</div>
              <div className="adm-stat-val">{queries.length}</div>
              <div className="adm-stat-lbl">Total Tickets</div>
            </div>
          </div>

          {/* Pending orders */}
          {pendingOrders > 0 && (
            <div className="adm-card" style={{marginTop:20}}>
              <div className="adm-card-title">⚡ Pending Orders — Action Required ({pendingOrders})</div>
              {orders.filter(o => !o.adminAccepted && !o.adminRejected && o.status !== 'Cancelled').map(order => (
                <div className="adm-order-row" key={order.id}>
                  <div className="adm-order-info">
                    <div className="adm-order-top">
                      <span className="adm-order-id">#{order.id}</span>
                      <span className="adm-status-badge pending">⏳ Pending</span>
                      <span className="adm-order-date">{fmtDateShort(order.placedAt || order.date)}</span>
                    </div>
                    <div className="adm-order-user">{order.userName} · {order.userEmail}</div>
                    {order.userPhone && <div className="adm-order-phone">📞 +91 {order.userPhone}</div>}
                    <div className="adm-order-items-row">
                      {(order.items || []).map((it, i) => (
                        <span key={i} className="adm-item-chip">{it.name} × {it.qty}</span>
                      ))}
                    </div>
                    <div className="adm-order-total">₹{Number(order.total || 0).toLocaleString('en-IN')}</div>
                  </div>
                  <div className="adm-order-actions">
                    <button className="adm-btn-accept" onClick={() => { setShipModal(order); setShipDays(5); }}>✅ Accept</button>
                    <button className="adm-btn-reject" onClick={() => rejectOrder(order)}>❌ Reject</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Open queries */}
          {openQueries > 0 && (
            <div className="adm-card" style={{marginTop:14}}>
              <div className="adm-card-title">🔔 Open Support Tickets ({openQueries})</div>
              {queries.filter(q => q.status !== 'Resolved').slice(0, 4).map(q => (
                <div className="adm-query-row" key={q.id}>
                  <div className="adm-query-header">
                    <span className="adm-query-user">{q.userName}</span>
                    <span className="adm-query-cat">{q.category}</span>
                    <span className="adm-query-date">{fmtDateShort(q.date)}</span>
                  </div>
                  <div className="adm-query-subject">{q.subject}</div>
                  <button className="adm-btn-reply" onClick={() => { setTab('queries'); }}>Reply in Support tab →</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ═══════════ ORDERS ═══════════ */}
      {tab === 'orders' && (
        <div className="adm-section">
          {/* Filter chips */}
          <div className="adm-filter-row">
            {[
              { id:'all',       label:`All (${orders.length})` },
              { id:'pending',   label:`⏳ Pending (${orders.filter(o=>!o.adminAccepted&&!o.adminRejected&&o.status!=='Cancelled').length})` },
              { id:'confirmed', label:`✅ Confirmed` },
              { id:'shipped',   label:`🚚 Shipped` },
              { id:'delivered', label:`📬 Delivered` },
              { id:'cancelled', label:`❌ Cancelled` },
            ].map(f => (
              <button key={f.id} className={`adm-filter-chip${orderFilter === f.id ? ' on' : ''}`} onClick={() => setOrderFilter(f.id)}>
                {f.label}
              </button>
            ))}
          </div>

          <div className="adm-card">
            <div className="adm-card-title">📦 Orders ({filteredOrders.length})</div>
            {filteredOrders.length === 0 ? (
              <div className="adm-empty">No orders match this filter</div>
            ) : filteredOrders.map(order => (
              <div className={`adm-order-row full${order.adminAccepted ? ' accepted' : order.adminRejected ? ' rejected' : ''}`} key={order.id}>
                <div className="adm-order-info">
                  <div className="adm-order-top">
                    <span className="adm-order-id">#{order.id}</span>
                    <span className={`adm-status-badge ${(order.status||'').toLowerCase().replace(/\s/g,'-')}`}>
                      {order.status === 'Pending' ? '⏳ Pending' : order.status}
                    </span>
                    <span className="adm-order-date">Placed: {fmtDateShort(order.placedAt || order.date)}</span>
                    {order.estimatedShip && (
                      <span className="adm-ship-date">📅 Ships by: {fmtDateShort(order.estimatedShip)}</span>
                    )}
                  </div>
                  <div className="adm-order-user">
                    <strong>{order.userName}</strong>
                    <span style={{color:'var(--text-3)'}}> · {order.userEmail}</span>
                    {order.userPhone && <span style={{color:'var(--text-3)'}}> · 📞 +91{order.userPhone}</span>}
                  </div>
                  <div className="adm-order-address" style={{fontSize:'0.8rem',color:'var(--text-3)',margin:'4px 0'}}>
                    📍 {order.address || 'No address'}
                  </div>
                  <div className="adm-order-items-row">
                    {(order.items || []).map((it, i) => (
                      <span key={i} className="adm-item-chip">{it.name} × {it.qty}</span>
                    ))}
                  </div>
                  <div style={{display:'flex',gap:16,marginTop:4,flexWrap:'wrap'}}>
                    <div className="adm-order-total">Total: <strong>₹{Number(order.total || 0).toLocaleString('en-IN')}</strong></div>
                    <div style={{fontSize:'0.8rem',color:'var(--text-3)'}}>Pay: {order.payMethod}</div>
                    {order.confirmedAt  && <div style={{fontSize:'0.8rem',color:'var(--green)'}}>✅ Confirmed: {fmtDateShort(order.confirmedAt)}</div>}
                    {order.shippedAt    && <div style={{fontSize:'0.8rem',color:'var(--blue)'}}>🚚 Shipped: {fmtDateShort(order.shippedAt)}</div>}
                    {order.deliveredAt  && <div style={{fontSize:'0.8rem',color:'var(--teal)'}}>📬 Delivered: {fmtDateShort(order.deliveredAt)}</div>}
                  </div>
                </div>
                <div className="adm-order-actions">
                  {!order.adminAccepted && !order.adminRejected && order.status !== 'Cancelled' && (
                    <>
                      <button className="adm-btn-accept" onClick={() => { setShipModal(order); setShipDays(5); }}>✅ Accept</button>
                      <button className="adm-btn-reject" onClick={() => rejectOrder(order)}>❌ Reject</button>
                    </>
                  )}
                  {order.adminAccepted && order.status === 'Confirmed' && (
                    <button className="adm-btn-ship" onClick={() => updateOrderStatus(order, 'Shipped')}>🚚 Mark Shipped</button>
                  )}
                  {order.status === 'Shipped' && (
                    <button className="adm-btn-deliver" onClick={() => updateOrderStatus(order, 'Delivered')}>📬 Mark Delivered</button>
                  )}
                  {(order.adminAccepted || order.adminRejected) && (
                    <span className="adm-action-done">
                      {order.adminAccepted ? '✅ Accepted' : '❌ Rejected'}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════ SUPPORT ═══════════ */}
      {tab === 'queries' && (
        <div className="adm-section">
          <div className="adm-card">
            <div className="adm-card-title">💬 Support Tickets ({queries.length})</div>
            {queries.length === 0 ? (
              <div className="adm-empty">No support tickets yet</div>
            ) : queries.map(q => (
              <div className={`adm-query-row full${q.status === 'Resolved' ? ' resolved' : ''}`} key={q.id}>
                <div className="adm-query-header">
                  <span className="adm-query-user">{q.userName}</span>
                  <span style={{color:'var(--text-3)',fontSize:'0.8rem'}}>{q.userEmail}</span>
                  {q.phone && <span style={{color:'var(--text-3)',fontSize:'0.8rem'}}>· 📞 {q.phone}</span>}
                  <span className="adm-query-cat">{q.category}</span>
                  <span className={`adm-q-status ${q.status === 'Resolved' ? 'resolved' : 'open'}`}>
                    {q.status === 'Resolved' ? '✅ Resolved' : '⏳ Open'}
                  </span>
                  <span className="adm-query-date">{fmtDateShort(q.date)}</span>
                  <button
                    style={{marginLeft:'auto',background:'none',border:'none',cursor:'pointer',color:'var(--text-3)',fontSize:'0.8rem'}}
                    onClick={() => deleteQuery(q.id)}
                  >🗑️</button>
                </div>
                <div className="adm-query-subject">{q.subject}</div>
                <div className="adm-query-body">{q.message}</div>
                {q.adminReply && (
                  <div className="adm-reply-sent">
                    <strong>Your Reply:</strong> {q.adminReply}
                    <div style={{fontSize:'0.72rem',color:'var(--text-3)',marginTop:4}}>{fmtDateShort(q.repliedAt)}</div>
                  </div>
                )}
                {q.status !== 'Resolved' && (
                  <div className="adm-reply-section">
                    {replyOpen[q.id] ? (
                      <>
                        <textarea
                          className="adm-reply-input"
                          placeholder="Type your reply…"
                          value={replyText[q.id] || ''}
                          onChange={e => setReplyText(r => ({ ...r, [q.id]: e.target.value }))}
                          rows={3}
                        />
                        <div style={{display:'flex',gap:8,marginTop:8}}>
                          <button className="adm-btn-accept" onClick={() => replyQuery(q.id)}>📨 Send & Resolve</button>
                          <button style={{background:'var(--bg-raised)',border:'1px solid var(--line-med)',borderRadius:'var(--r)',padding:'8px 14px',cursor:'pointer',color:'var(--text-2)',fontFamily:'var(--sans)',fontSize:'0.82rem',fontWeight:600}} onClick={() => setReplyOpen(r => ({ ...r, [q.id]: false }))}>Cancel</button>
                        </div>
                      </>
                    ) : (
                      <button className="adm-btn-reply" onClick={() => setReplyOpen(r => ({ ...r, [q.id]: true }))}>💬 Reply</button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════ USERS ═══════════ */}
      {tab === 'users' && (
        <div className="adm-section">
          <div className="adm-card">
            <div className="adm-card-title">👥 Registered Users ({filteredAccounts.length})</div>
            {filteredAccounts.length === 0 ? (
              <div className="adm-empty">No users found</div>
            ) : filteredAccounts.map((acc, i) => {
              const userOrders  = orders.filter(o => o.userEmail === acc.email);
              const userRevenue = userOrders.filter(o => o.status !== 'Cancelled').reduce((s, o) => s + (Number(o.total) || 0), 0);
              const walletData  = wallets.find(w => w.email === acc.email) || { balance: 0, coins: 0 };
              return (
                <div className="adm-user-row" key={i}>
                  <div className="adm-user-avatar">{acc.name?.charAt(0).toUpperCase()}</div>
                  <div className="adm-user-info">
                    <div className="adm-user-name">{acc.name}</div>
                    <div className="adm-user-email">{acc.email}</div>
                    {acc.phone && <div className="adm-user-phone">📞 +91 {acc.phone}</div>}
                    <div style={{display:'flex',gap:8,marginTop:6,flexWrap:'wrap'}}>
                      {acc.mission && <span className="pill pill-brand">{acc.mission}</span>}
                      <span className="pill pill-blue">{userOrders.length} orders</span>
                      <span className="pill pill-green">₹{userRevenue.toLocaleString('en-IN')} spent</span>
                      <span className="pill pill-amber">₹{Number(walletData.balance).toLocaleString('en-IN')} wallet</span>
                    </div>
                  </div>
                  <div className="adm-user-actions">
                    <button className="adm-btn-accept" style={{fontSize:'0.75rem',padding:'6px 12px'}}
                      onClick={() => { const amt = prompt(`Credit amount to ${acc.name}'s wallet:`); if (amt && !isNaN(Number(amt)) && Number(amt) > 0) creditWallet(acc, Number(amt)); }}>
                      💰 Credit
                    </button>
                    <button className="adm-btn-reject" style={{fontSize:'0.75rem',padding:'6px 12px'}} onClick={() => deleteAccount(acc)}>
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ═══════════ WALLETS ═══════════ */}
      {tab === 'wallets' && (
        <div className="adm-section">
          <div className="adm-card">
            <div className="adm-card-title">💳 Wallet Balances</div>
            <div className="adm-wallet-total">
              Total across all wallets:{' '}
              <strong style={{color:'var(--green)',fontFamily:'var(--mono)'}}>
                ₹{totalWalletBal.toLocaleString('en-IN')}
              </strong>
              {' '}·{' '}
              Total coins:{' '}
              <strong style={{color:'var(--amber)',fontFamily:'var(--mono)'}}>
                🪙 {wallets.reduce((s, w) => s + (w.coins || 0), 0).toLocaleString('en-IN')} ApexCoins
              </strong>
            </div>
            {wallets.length === 0 ? (
              <div className="adm-empty">No wallets found</div>
            ) : wallets.map((w, i) => (
              <div className="adm-wallet-row" key={i}>
                <div className="adm-wallet-avatar">{w.name?.charAt(0).toUpperCase()}</div>
                <div className="adm-wallet-info">
                  <div className="adm-wallet-name">{w.name}</div>
                  <div className="adm-wallet-email">{w.email}</div>
                  <div style={{fontSize:'0.78rem',color:'var(--text-3)'}}>{w.txnCount} transactions</div>
                </div>
                <div className="adm-wallet-bal">
                  <span style={{color:'var(--green)',fontFamily:'var(--mono)',fontWeight:800,fontSize:'1.1rem'}}>
                    ₹{Number(w.balance || 0).toLocaleString('en-IN')}
                  </span>
                  <span style={{color:'var(--amber)',fontSize:'0.82rem'}}>🪙 {w.coins || 0} coins</span>
                </div>
                <button className="adm-btn-accept" style={{fontSize:'0.75rem',padding:'6px 12px',flexShrink:0}}
                  onClick={() => { const amt = prompt(`Credit ₹ to ${w.name}'s wallet:`); if (amt && !isNaN(Number(amt)) && Number(amt) > 0) creditWallet(w, Number(amt)); }}>
                  💰 Credit
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════ ANALYTICS ═══════════ */}
      {tab === 'analytics' && (
        <div className="adm-section">
          <div className="adm-stats-grid" style={{gridTemplateColumns:'repeat(4,1fr)'}}>
            <div className="adm-stat" style={{'--ac':'var(--brand)','--ab':'var(--brand-dim)','--abn':'var(--brand-border)'}}>
              <div className="adm-stat-icon">📦</div>
              <div className="adm-stat-val">{orders.filter(o=>o.status==='Delivered').length}</div>
              <div className="adm-stat-lbl">Completed Orders</div>
            </div>
            <div className="adm-stat" style={{'--ac':'var(--red)','--ab':'var(--red-bg)','--abn':'var(--red-line)'}}>
              <div className="adm-stat-icon">❌</div>
              <div className="adm-stat-val">{orders.filter(o=>o.status==='Cancelled').length}</div>
              <div className="adm-stat-lbl">Cancelled Orders</div>
            </div>
            <div className="adm-stat" style={{'--ac':'var(--blue)','--ab':'var(--blue-bg)','--abn':'var(--blue-line)'}}>
              <div className="adm-stat-icon">💎</div>
              <div className="adm-stat-val">₹{orders.length > 0 ? Math.round(totalRevenue / orders.filter(o=>o.status!=='Cancelled').length || 0).toLocaleString('en-IN') : 0}</div>
              <div className="adm-stat-lbl">Avg Order Value</div>
            </div>
            <div className="adm-stat" style={{'--ac':'var(--green)','--ab':'var(--green-bg)','--abn':'var(--green-line)'}}>
              <div className="adm-stat-icon">🔄</div>
              <div className="adm-stat-val">{accounts.length > 0 ? (orders.length / accounts.length).toFixed(1) : 0}</div>
              <div className="adm-stat-lbl">Orders per User</div>
            </div>
          </div>

          {/* Top users by orders */}
          <div className="adm-card" style={{marginTop:20}}>
            <div className="adm-card-title">🏆 Top Users by Revenue</div>
            {accounts.length === 0 ? <div className="adm-empty">No users yet</div> : (
              accounts.map(acc => {
                const rev = orders.filter(o=>o.userEmail===acc.email && o.status!=='Cancelled').reduce((s,o)=>s+(Number(o.total)||0),0);
                return { ...acc, revenue: rev, orderCount: orders.filter(o=>o.userEmail===acc.email).length };
              }).sort((a,b)=>b.revenue-a.revenue).slice(0,10).map((acc, i) => (
                <div key={i} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 0',borderBottom:'1px solid var(--line-low)'}}>
                  <span style={{fontFamily:'var(--mono)',fontWeight:900,color:'var(--text-3)',width:24}}>#{i+1}</span>
                  <div className="adm-user-avatar" style={{width:36,height:36,fontSize:'0.85rem'}}>{acc.name?.charAt(0).toUpperCase()}</div>
                  <div style={{flex:1}}>
                    <div style={{fontWeight:700,fontSize:'0.9rem'}}>{acc.name}</div>
                    <div style={{fontSize:'0.78rem',color:'var(--text-3)'}}>{acc.orderCount} orders · {acc.email}</div>
                  </div>
                  <div style={{color:'var(--green)',fontFamily:'var(--mono)',fontWeight:800}}>₹{acc.revenue.toLocaleString('en-IN')}</div>
                </div>
              ))
            )}
          </div>

          {/* Product popularity */}
          <div className="adm-card" style={{marginTop:14}}>
            <div className="adm-card-title">🛍️ Most Ordered Products</div>
            {(() => {
              const pMap = {};
              orders.filter(o=>o.status!=='Cancelled').forEach(o => {
                (o.items||[]).forEach(it => {
                  if (!pMap[it.name]) pMap[it.name] = { name: it.name, qty: 0, revenue: 0 };
                  pMap[it.name].qty += (it.qty || 1);
                  pMap[it.name].revenue += (it.price || 0) * (it.qty || 1);
                });
              });
              const sorted = Object.values(pMap).sort((a,b)=>b.qty-a.qty).slice(0,8);
              return sorted.length === 0 ? <div className="adm-empty">No product data yet</div> : sorted.map((p, i) => (
                <div key={i} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 0',borderBottom:'1px solid var(--line-low)'}}>
                  <span style={{fontFamily:'var(--mono)',fontWeight:900,color:'var(--text-3)',width:24}}>#{i+1}</span>
                  <div style={{flex:1}}>
                    <div style={{fontWeight:700,fontSize:'0.9rem'}}>{p.name}</div>
                    <div style={{fontSize:'0.78rem',color:'var(--text-3)'}}>{p.qty} units sold</div>
                  </div>
                  <div style={{color:'var(--green)',fontFamily:'var(--mono)',fontWeight:800}}>₹{p.revenue.toLocaleString('en-IN')}</div>
                </div>
              ));
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
