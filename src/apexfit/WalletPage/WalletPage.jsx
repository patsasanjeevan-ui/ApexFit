import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLS } from '../hooks/useLS.js';
import {
  getCurrentEmail,
  getCurrentName,
  findAccountByName,
  findAccountByPhone,
  creditOtherWallet,
} from '../utils/userKeys.js';
import WalletCreate from './WalletCreate.jsx';
import './WalletPage.css';
import './WalletCreate.css';

/* ─── Wallet Policy Constants ─── */
const MAX_BALANCE    = 50000;   // max wallet balance
const MAX_TOPUP      = 10000;   // max single top-up
const DAILY_LIMIT    = 10000;   // max send per day
const TAX_THRESHOLD  = 5000;    // tax-free daily send threshold
const TAX_RATE       = 0.02;    // 2% on excess above threshold

function getTodayKey(email) {
  const d = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  return `ax_wallet_sent:${email}:${d}`;
}
function getDailySent(email) {
  return Number(localStorage.getItem(getTodayKey(email)) || 0);
}
function addDailySent(email, amt) {
  const key = getTodayKey(email);
  const cur = Number(localStorage.getItem(key) || 0);
  localStorage.setItem(key, String(cur + amt));
}
function calcTax(alreadySent, amount) {
  const totalAfter = alreadySent + amount;
  if (totalAfter <= TAX_THRESHOLD) return 0;
  const taxableBase = alreadySent >= TAX_THRESHOLD
    ? amount
    : totalAfter - TAX_THRESHOLD;
  return Math.max(1, Math.ceil(taxableBase * TAX_RATE));
}

/* ─── Constants ─── */
const ADD_AMOUNTS = [100, 250, 500, 1000, 2000, 5000];

const ADD_METHODS = [
  { id: 'upi',     icon: '📱', name: 'UPI',                 sub: 'GPay · PhonePe · Paytm · Any UPI ID' },
  { id: 'card',    icon: '💳', name: 'Debit / Credit Card', sub: 'Visa · Mastercard · RuPay'           },
  { id: 'netbank', icon: '🏛️', name: 'Net Banking',         sub: 'All major Indian banks'               },
  { id: 'wallet2', icon: '👜', name: 'Other Wallet',        sub: 'Amazon Pay · MobiKwik · JioMoney'    },
];

const UPI_APPS = [
  { key: 'gpay',      label: 'GPay',      color: '#4285F4', letter: 'G' },
  { key: 'phonepe',   label: 'PhonePe',   color: '#5F259F', letter: 'P' },
  { key: 'paytm',     label: 'Paytm',     color: '#00B9F1', letter: 'T' },
  { key: 'amazonpay', label: 'Amazon Pay',color: '#FF9900', letter: 'A' },
  { key: 'bhim',      label: 'BHIM',      color: '#00827F', letter: 'B' },
  { key: 'other',     label: 'Other UPI', color: '#888',    letter: '+' },
];

const CASHBACK_RULES = [
  { icon: '🛒', name: 'Supplement Purchase', pct: '5%', color: 'var(--green)',  bg: 'var(--green-bg)',  border: 'var(--green-line)'  },
  { icon: '🏋️', name: 'Equipment Orders',   pct: '3%', color: 'var(--blue)',   bg: 'var(--blue-bg)',   border: 'var(--blue-line)'   },
  { icon: '⚡',  name: 'Workout Milestones', pct: '2%', color: 'var(--brand)',  bg: 'var(--brand-dim)', border: 'var(--brand-border)'},
  { icon: '🥗', name: 'Nutrition Logging',  pct: '1%', color: 'var(--teal)',   bg: 'var(--teal-bg)',   border: 'var(--teal-line)'   },
];

const COIN_RATES = [
  { icon: '⚡', action: 'Log Exercise',    coins: 5  },
  { icon: '🥗', action: 'Log Meal',        coins: 2  },
  { icon: '🛒', action: 'Make a Purchase', coins: 10 },
  { icon: '🎯', action: 'Hit Daily Goal',  coins: 15 },
];

const PRIZE_POOL  = [50, 0, 100, 0, 25, 200, 0, 75, 0, 500, 0, 50];
const MAX_SCRATCH = 3;

function makeTxn(desc, amount, type) {
  return { id: Date.now() + Math.random(), desc, amount, type, date: new Date().toISOString() };
}

/* ─────────── PIN MODAL ─────────── */
function PinModal({ title, subtitle, onSuccess, onClose }) {
  const [pin, setPin]     = useState('');
  const [err, setErr]     = useState('');
  const [loading, setLd]  = useState(false);

  const myEmail = getCurrentEmail();
  const saved   = localStorage.getItem(`ax_wallet_pin:${myEmail}`) || '1234';

  const handleKey = k => {
    if (loading) return;
    if (k === 'del') { setPin(p => p.slice(0, -1)); setErr(''); return; }
    if (pin.length >= 4) return;
    const next = pin + k;
    setPin(next); setErr('');
    if (next.length === 4) {
      setLd(true);
      setTimeout(() => {
        if (next === saved) { onSuccess(); }
        else { setErr('Incorrect PIN. Try again.'); setPin(''); setLd(false); }
      }, 650);
    }
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal wp-pin-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <span className="modal-title">{title}</span>
          <button className="modal-x" onClick={onClose}>✕</button>
        </div>
        <p className="wp-pin-sub">{subtitle}</p>
        <div className="wp-pin-dots">
          {[0,1,2,3].map(i => <div key={i} className={`wp-pin-dot${i < pin.length ? ' filled' : ''}`} />)}
        </div>
        {err    && <div className="wp-pin-err">{err}</div>}
        {loading && <div className="wp-pin-loading"><span className="spinner" /></div>}
        <div className="wp-numpad">
          {['1','2','3','4','5','6','7','8','9','','0','del'].map((k, i) => (
            <button
              key={i}
              className={`wp-numpad-key${k===''?' empty':''}${k==='del'?' del-key':''}`}
              onClick={() => k && handleKey(k)}
              disabled={loading}
            >
              {k === 'del' ? '⌫' : k}
            </button>
          ))}
        </div>
        <p className="wp-pin-hint">Default PIN: 1234 · Change in Profile → Settings</p>
      </div>
    </div>
  );
}

/* ─────────── SCRATCH MODAL ─────────── */
function ScratchModal({ cardIdx, onReveal, onClose }) {
  const [done, setDone] = useState(false);
  const prize = PRIZE_POOL[cardIdx % PRIZE_POOL.length];
  const reveal = () => {
    if (done) return;
    setDone(true);
    onReveal(prize);
  };
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal wp-scratch-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <span className="modal-title">🎰 Scratch &amp; Win</span>
          <button className="modal-x" onClick={onClose}>✕</button>
        </div>
        <div className={`wp-scratch-card${done?' revealed':''}`} onClick={reveal}>
          {!done ? (
            <div className="wp-sc-front">
              <div className="wp-sc-shimmer" />
              <span className="wp-sc-emoji">🎰</span>
              <p className="wp-sc-hint">Tap to Scratch!</p>
              <p className="wp-sc-sub">Good luck 🍀</p>
            </div>
          ) : (
            <div className={`wp-sc-back${prize>0?' win':' lose'}`}>
              <span className="wp-sc-result-ico">{prize>0?'🎉':'😔'}</span>
              <div className="wp-sc-prize">{prize>0?`₹${prize}`:'Better Luck!'}</div>
              <p className="wp-sc-msg">{prize>0?'Added to your wallet instantly!':'Try your next card'}</p>
            </div>
          )}
        </div>
        {done && (
          <button className="wp-full-btn" onClick={onClose}>
            {prize>0?`🎉 Collect ₹${prize}`:'Close'}
          </button>
        )}
      </div>
    </div>
  );
}

/* ─────────── CONFIRM DIALOG ─────────── */
function ConfirmDlg({ icon, title, msg, confirmLabel, onOk, onCancel }) {
  return (
    <div className="overlay" onClick={onCancel}>
      <div className="modal" style={{ maxWidth:360 }} onClick={e => e.stopPropagation()}>
        <div style={{ textAlign:'center', fontSize:'2.5rem', marginBottom:12 }}>{icon||'⚠️'}</div>
        {title && <div style={{ fontFamily:'var(--serif)', fontSize:'1.1rem', fontWeight:700, textAlign:'center', marginBottom:8 }}>{title}</div>}
        <p style={{ fontSize:'0.88rem', color:'var(--text-2)', textAlign:'center', marginBottom:22, lineHeight:1.6 }}>{msg}</p>
        <div style={{ display:'flex', gap:10 }}>
          <button className="btn btn-secondary" style={{ flex:1, justifyContent:'center' }} onClick={onCancel}>Cancel</button>
          <button className="btn" style={{ flex:1, justifyContent:'center', background:'var(--red)', color:'white', border:'none' }} onClick={onOk}>{confirmLabel||'Confirm'}</button>
        </div>
      </div>
    </div>
  );
}

/* ─────────── TXN ROW ─────────── */
function TxnRow({ t, full }) {
  const d   = new Date(t.date);
  const fmt = full
    ? d.toLocaleString('en-IN',{ day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' })
    : d.toLocaleString('en-IN',{ day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' });
  return (
    <div className="wp-txn-row">
      <div className={`wp-txn-icon ${t.type}`}>{t.type==='credit'?'↑':'↓'}</div>
      <div className="wp-txn-info">
        <span className="wp-txn-desc">{t.desc}</span>
        <span className="wp-txn-date">{fmt}</span>
      </div>
      <span className={`wp-txn-amt ${t.type}`}>{t.type==='credit'?'+':'−'}₹{Number(t.amount).toLocaleString('en-IN')}</span>
    </div>
  );
}

/* ══════════════ MAIN WALLET ══════════════ */
export default function WalletPage() {
  const nav = useNavigate();
  const isDemo   = localStorage.getItem('ax_demo') === 'yes';
  const [privateMode, setPrivateMode] = useState(() => localStorage.getItem('ax_private_mode') === 'true');
  const togglePrivate = () => {
    const next = !privateMode;
    setPrivateMode(next);
    localStorage.setItem('ax_private_mode', String(next));
  };
  const myEmail  = getCurrentEmail();

  // Wallet creation gate
  const [walletCreated, setWalletCreated] = useState(
    () => localStorage.getItem(`ax_wallet_created:${myEmail}`) === 'yes'
  );

  // Per-user wallet state
  const [wallet,       setWallet]       = useLS('fw_wallet',       { balance:0, coins:0 });
  const [txns,         setTxns]         = useLS('fw_txns',         []);
  const [scratchUsed,  setScratchUsed]  = useLS('fw_scratch_used', 0);
  const [history]                         = useLS('fw_history',      []);
  const [nutrition]                       = useLS('fw_nutrition',    { log: [], water: {} });
  const [userOrders]                      = useLS('fw_orders',       []);

  const balance   = isDemo ? 0 : (Number(wallet.balance) || 0);
  const coins     = isDemo ? 0 : (Number(wallet.coins)   || 0);
  // eslint-disable-next-line react-hooks/purity
  const nowMs     = useMemo(() => Date.now(), []);
  const workoutsLast7 = history.filter(h => (nowMs - new Date(h.date)) < 7 * 86400000).length;
  const nutritionDaysLast7 = new Set((nutrition.log || [])
    .filter(e => (nowMs - new Date(e.date)) < 7 * 86400000)
    .map(e => (e.date || '').slice(0, 10))).size;
  const workoutReward = workoutsLast7 >= 5 ? 1 : 0;
  const nutritionReward = nutritionDaysLast7 >= 7 ? 1 : 0;
  const purchaseReward = userOrders.some(o => Number(o.total) >= 2000) ? 1 : 0;
  const cardsEarned = Math.min(MAX_SCRATCH, workoutReward + nutritionReward + purchaseReward);
  const cardsLeft = Math.max(0, cardsEarned - (Number(scratchUsed) || 0));
  const dailySent = getDailySent(myEmail);

  const [tab,       setTab]       = useState('overview');
  const [addAmt,    setAddAmt]    = useState(500);
  const [addMethod, setAddMethod] = useState('upi');
  const [txnFilter, setTxnFilter] = useState('all');
  const [toast,     setToast]     = useState('');

  /* Send state */
  const [sendMode,    setSendMode]    = useState('apex');   // 'apex' | 'upi'
  const [recipName,   setRecipName]   = useState('');       // apex: name or phone search
  const [recipFound,  setRecipFound]  = useState(null);     // resolved account object
  const [recipErr,    setRecipErr]    = useState('');
  const [upiId,       setUpiId]       = useState('');
  const [selUpiApp,   setSelUpiApp]   = useState('');
  const [sendAmt,     setSendAmt]     = useState('');
  const [sendNote,    setSendNote]    = useState('');

  /* Modals */
  const [pinFor,       setPinFor]       = useState(null);
  const [showScratch,  setShowScratch]  = useState(false);
  const [showConfDel,  setShowConfDel]  = useState(false);

  const showT = msg => { setToast(msg); setTimeout(()=>setToast(''), 3200); };

  /* ── Stats ── */
  const totalCredit = txns.filter(t=>t.type==='credit').reduce((s,t)=>s+Number(t.amount),0);
  const totalDebit  = txns.filter(t=>t.type==='debit' ).reduce((s,t)=>s+Number(t.amount),0);
  const filteredTxns = txnFilter==='all' ? txns : txns.filter(t=>t.type===txnFilter);

  /* ── Apex recipient lookup ── */
  const lookupRecipient = () => {
    const input = recipName.trim();
    if (!input) { setRecipErr('Enter recipient phone number, UPI ID, or name'); setRecipFound(null); return; }
    // Try phone first
    const digits = input.replace(/\D/g,'');
    let found = null;
    if (digits.length === 10 && /^[6-9]/.test(digits)) {
      found = findAccountByPhone(digits);
    }
    // Fallback: name search
    if (!found) found = findAccountByName(input);
    if (!found) { setRecipErr(`No ApexFit Wallet found for "${input}". Check the phone number or name.`); setRecipFound(null); return; }
    if (found.email === myEmail) { setRecipErr("You can't send money to yourself"); setRecipFound(null); return; }
    setRecipErr('');
    setRecipFound(found);
  };

  /* ── Add Money ── */
  const handleTopup = () => {
    if (isDemo)                        { showT('⚠️ Demo — create a real account'); return; }
    if (!addAmt || addAmt < 10)        { showT('Minimum top-up is ₹10'); return; }
    if (addAmt > MAX_TOPUP)            { showT(`⚠️ Maximum single top-up is ₹${MAX_TOPUP.toLocaleString('en-IN')}`); return; }
    if (balance + addAmt > MAX_BALANCE){ showT(`⚠️ Wallet limit is ₹${MAX_BALANCE.toLocaleString('en-IN')}. You can add at most ₹${(MAX_BALANCE - balance).toLocaleString('en-IN')}`); return; }
    setPinFor('topup');
  };
  const confirmTopup = () => {
    setPinFor(null);
    const newBal   = balance + addAmt;
    const newCoins = coins + Math.floor(addAmt / 10);
    setWallet({ balance: newBal, coins: newCoins });
    setTxns(t => [makeTxn(`Added via ${ADD_METHODS.find(m=>m.id===addMethod)?.name}`, addAmt, 'credit'), ...t]);
    showT(`✅ ₹${addAmt.toLocaleString('en-IN')} added to your wallet!`);
  };

  /* ── Send Money ── */
  const handleSend = () => {
    if (isDemo) { showT('⚠️ Demo — cannot send money'); return; }
    const amt = Number(sendAmt);
    if (!amt || amt < 1)             { showT('Enter a valid amount (minimum ₹1)'); return; }
    if (amt > DAILY_LIMIT)           { showT(`⚠️ Maximum single transfer is ₹${DAILY_LIMIT.toLocaleString('en-IN')}`); return; }
    const ds = getDailySent(myEmail);
    if (ds >= DAILY_LIMIT)           { showT(`⚠️ Daily send limit of ₹${DAILY_LIMIT.toLocaleString('en-IN')} reached. Resets at midnight.`); return; }
    if (ds + amt > DAILY_LIMIT)      { showT(`⚠️ This transfer exceeds your daily limit. You can send ₹${(DAILY_LIMIT - ds).toLocaleString('en-IN')} more today.`); return; }
    const tax = calcTax(ds, amt);
    const totalDeduct = amt + tax;
    if (totalDeduct > balance)       { showT(`⚠️ Insufficient balance. Amount + tax = ₹${totalDeduct.toLocaleString('en-IN')}, available ₹${balance.toLocaleString('en-IN')}`); return; }
    if (sendMode === 'apex') {
      if (!recipFound) { showT('Search and confirm the recipient first'); return; }
    } else {
      if (!upiId.trim()) { showT('Enter UPI ID or mobile number'); return; }
      const d = upiId.replace(/\D/g, '');
      if (d.length > 0 && !upiId.includes('@')) {
        if (d.length !== 10)  { showT('Mobile number must be exactly 10 digits'); return; }
        if (!/^[6-9]/.test(d)) { showT('Mobile number must start with 6, 7, 8, or 9'); return; }
      }
    }
    setPinFor('send');
  };
  const confirmSend = () => {
    setPinFor(null);
    const amt = Number(sendAmt);
    const ds  = getDailySent(myEmail);
    const tax = calcTax(ds, amt);
    const totalDeduct = amt + tax;

    if (sendMode === 'apex' && recipFound) {
      const senderName = getCurrentName() || 'ApexFit member';
      const recipLabel  = recipFound.name || recipFound.phone || recipFound.email || 'recipient';
      creditOtherWallet(recipFound.email, amt, senderName);
      setWallet(w => ({ ...w, balance: (Number(w.balance)||0) - totalDeduct }));
      const taxNote = tax > 0 ? ` (incl. ₹${tax} tax)` : '';
      setTxns(t => [makeTxn(
        `Sent to ${recipLabel}${sendNote ? ' · '+sendNote : ''}${taxNote}`,
        totalDeduct, 'debit'
      ), ...t]);
      addDailySent(myEmail, amt);
      showT(`✅ ₹${amt.toLocaleString('en-IN')} sent to ${recipLabel}${tax > 0 ? ` · ₹${tax} tax applied` : ''}`);
    } else {
      setWallet(w => ({ ...w, balance: (Number(w.balance)||0) - totalDeduct }));
      const taxNote = tax > 0 ? ` (incl. ₹${tax} tax)` : '';
      setTxns(t => [makeTxn(
        `Sent via UPI to ${upiId}${sendNote ? ' · '+sendNote : ''}${taxNote}`,
        totalDeduct, 'debit'
      ), ...t]);
      addDailySent(myEmail, amt);
      showT(`✅ ₹${amt.toLocaleString('en-IN')} sent via UPI${tax > 0 ? ` · ₹${tax} tax applied` : ''}`);
    }
    setSendAmt(''); setSendNote(''); setRecipName(''); setRecipFound(null); setRecipErr(''); setUpiId('');
  };

  const onPinSuccess = () => {
    if (pinFor==='topup') confirmTopup();
    else if (pinFor==='send') confirmSend();
    setPinFor(null);
  };

  /* ── Scratch ── */
  const openScratch = () => {
    if (isDemo)         { showT('⚠️ Disabled in Demo Mode'); return; }
    if (cardsLeft <= 0) { showT('No scratch cards available. Complete goals, log nutrition, or place a purchase to earn cards.'); return; }
    setShowScratch(true);
  };
  const handleScratchReveal = prize => {
    setScratchUsed(n => (Number(n) || 0) + 1);
    if (prize > 0) {
      setWallet(w => ({ ...w, balance:(Number(w.balance)||0)+prize }));
      setTxns(t => [makeTxn('Scratch & Win Reward', prize, 'credit'), ...t]);
      showT(`🎉 You won ₹${prize}!`);
    } else {
      showT('😔 Better luck next time! Keep completing goals to earn more cards.');
    }
    setShowScratch(false);
  };
  const onScratchClose = () => { setShowScratch(false); };

  /* ── Coins redeem ── */
  const redeemCoins = () => {
    if (isDemo)      { showT('⚠️ Demo — cannot redeem'); return; }
    if (coins < 100) { showT(`Need ${100-coins} more coins to redeem`); return; }
    const sets = Math.floor(coins/100), val = sets*10, used = sets*100;
    setWallet(w => ({ ...w, balance:(Number(w.balance)||0)+val, coins:(Number(w.coins)||0)-used }));
    setTxns(t => [makeTxn(`Coins redeemed (${used} → ₹${val})`, val, 'credit'), ...t]);
    showT(`✅ Redeemed ${used} coins for ₹${val}!`);
  };

  const delHistory = () => { setTxns([]); setShowConfDel(false); showT('Transaction history cleared'); };

  const TABS = [
    { id:'overview', label:'Overview',    emoji:'◉' },
    { id:'topup',    label:'Add Money',   emoji:'＋' },
    { id:'send',     label:'Send Money',  emoji:'↗'  },
    { id:'history',  label:'History',     emoji:'≡'  },
    { id:'scratch',  label:'Scratch',     emoji:'🎰' },
    { id:'cashback', label:'Cashback',    emoji:'%'  },
    { id:'coins',    label:'ApexCoins',   emoji:'🪙' },
    { id:'terms',    label:'T&C',         emoji:'📜' },
  ];

  /* ── Wallet creation gate ── */
  if (!walletCreated && !isDemo) {
    return (
      <div className="page wp-page fade-up">
        <div className="ph">
          <div><div className="ph-title">My Wallet</div><div className="ph-sub">Set up your secure digital wallet to get started</div></div>
        </div>
        <WalletCreate onCreated={() => setWalletCreated(true)} />
      </div>
    );
  }

  return (
    <div className="page wp-page fade-up">
      <div className={`toast${toast?' show':''}`}>{toast}</div>

      {/* Modals */}
      {pinFor && (
        <PinModal
          title={pinFor==='topup'?'Confirm Top-up':'Confirm Transfer'}
          subtitle={pinFor==='topup'
            ? `Adding ₹${Number(addAmt).toLocaleString('en-IN')} to your wallet`
            : `Sending ₹${Number(sendAmt).toLocaleString('en-IN')} to ${sendMode==='apex'?(recipFound?.name||'?'):(upiId||'UPI')}`
          }
          onSuccess={onPinSuccess}
          onClose={() => setPinFor(null)}
        />
      )}
      {showScratch && (
        <ScratchModal cardIdx={Number(scratchUsed)||0} onReveal={handleScratchReveal} onClose={onScratchClose} />
      )}
      {showConfDel && (
        <ConfirmDlg
          icon="🗑️" title="Clear History?"
          msg="Delete all transaction history? Your wallet balance will not be affected."
          confirmLabel="Yes, Clear" onOk={delHistory} onCancel={() => setShowConfDel(false)}
        />
      )}

      {/* ── Header ── */}
      <div className="ph">
        <div>
          <div className="ph-title">My Wallet</div>
          <div className="ph-sub">Your personal balance · Send &amp; receive · Earn rewards</div>
        </div>
        {isDemo && <span className="pill pill-amber">⚠️ Demo — Balance Locked ₹0</span>}
      </div>

      {/* ── Hero ── */}
      <div className="wp-hero">
        <div className="wp-hero-glow1" /><div className="wp-hero-glow2" />
        <div className="wp-hero-left">
          <div style={{display:'flex',alignItems:'center',gap:12}}>
            <p className="wp-hero-label" style={{margin:0}}>Available Balance</p>
            <button
              className={`wp-private-btn${privateMode?' active':''}`}
              onClick={togglePrivate}
              title={privateMode?'Show Balance':'Hide Balance'}
            >
              {privateMode ? '🔒 Private' : '👁 Visible'}
            </button>
          </div>
          <div className="wp-hero-bal" style={{letterSpacing: privateMode ? '0.12em' : undefined}}>
            {privateMode ? '••••••' : `₹${balance.toLocaleString('en-IN',{minimumFractionDigits:2})}`}
          </div>
          <div className="wp-hero-chips">
            <span className="wp-hero-chip"><span>🪙</span>{coins.toLocaleString()} Coins</span>
            <span className="wp-hero-chip"><span>🎰</span>{cardsLeft} Scratch Cards</span>
            <span className="wp-hero-chip"><span>#</span>{txns.length} Transactions</span>
          </div>
        </div>
        <div className="wp-hero-actions">
          {[
            { l:'Add Money',  e:'＋', c:'add',     fn:()=>setTab('topup')  },
            { l:'Send',       e:'↗',  c:'send',    fn:()=>setTab('send'), dis:isDemo },
            { l:'Scratch',    e:'🎰', c:'scratch', fn:openScratch, dis:cardsLeft<=0||isDemo },
            { l:'History',    e:'≡',  c:'hist',    fn:()=>setTab('history') },
          ].map(a=>(
            <button key={a.l} className={`wp-ha-btn wp-ha-${a.c}`} onClick={a.fn} disabled={a.dis}>
              <span className="wp-ha-emoji">{a.e}</span>
              <span>{a.l}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Stats ── */}
      <div className="wp-stats-grid">
        {[
          { l:'Total Credited', v:`₹${totalCredit.toLocaleString('en-IN')}`, c:'var(--green)', bg:'var(--green-bg)', bd:'var(--green-line)', i:'↑' },
          { l:'Total Spent',    v:`₹${totalDebit.toLocaleString('en-IN')}`,  c:'var(--red)',   bg:'var(--red-bg)',   bd:'var(--red-line)',   i:'↓' },
          { l:'Transactions',   v:txns.length,                               c:'var(--blue)',  bg:'var(--blue-bg)', bd:'var(--blue-line)',  i:'#' },
          { l:'Coins Balance',  v:coins.toLocaleString(),                    c:'var(--amber)', bg:'var(--amber-bg)',bd:'var(--amber-line)', i:'🪙'},
        ].map((s,i)=>(
          <div key={i} className="wp-stat-card" style={{borderColor:s.bd}}>
            <div className="wp-stat-icon" style={{background:s.bg,color:s.c}}>{s.i}</div>
            <div>
              <div className="wp-stat-val" style={{color:s.c}}>{s.v}</div>
              <div className="wp-stat-lbl">{s.l}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Tabs ── */}
      <div className="wp-tabs">
        {TABS.map(t=>(
          <button key={t.id} className={`wp-tab${tab===t.id?' active':''}`} onClick={()=>setTab(t.id)}>
            <span className="wp-tab-emoji">{t.emoji}</span><span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* ════ OVERVIEW ════ */}
      {tab==='overview' && (
        <div className="wp-section">
          <div className="wp-ov-grid">
            {[
              { e:'＋', l:'Add Money',    c:'var(--brand)',  bg:'var(--brand-dim)',  bd:'var(--brand-border)', fn:()=>setTab('topup')   },
              { e:'↗',  l:'Send Money',   c:'var(--green)',  bg:'var(--green-bg)',   bd:'var(--green-line)',   fn:()=>setTab('send'), dis:isDemo },
              { e:'🎰', l:'Scratch Card', c:'var(--purple)', bg:'var(--purple-bg)',  bd:'var(--purple-line)',  fn:openScratch, dis:cardsLeft<=0||isDemo },
              { e:'🪙', l:'Redeem Coins', c:'var(--amber)',  bg:'var(--amber-bg)',   bd:'var(--amber-line)',   fn:redeemCoins, dis:coins<100||isDemo },
              { e:'≡',  l:'Transactions', c:'var(--blue)',   bg:'var(--blue-bg)',    bd:'var(--blue-line)',    fn:()=>setTab('history') },
              { e:'%',  l:'Cashback',     c:'var(--teal)',   bg:'var(--teal-bg)',    bd:'var(--teal-line)',    fn:()=>setTab('cashback') },
            ].map((a,i)=>(
              <button key={i} className="wp-ov-btn" style={{borderColor:a.bd,color:a.c}} onClick={a.fn} disabled={a.dis}>
                <div className="wp-ov-icon" style={{background:a.bg,color:a.c}}>{a.e}</div>
                <span>{a.l}</span>
              </button>
            ))}
          </div>
          <div className="wp-sec-head">
            <span className="wp-sec-title">Recent Transactions</span>
            {txns.length > 5 && <button className="btn btn-ghost btn-sm" onClick={()=>setTab('history')}>View all {txns.length} →</button>}
          </div>
          {txns.length===0 ? (
            <div className="empty">
              <div className="ico">💳</div><h3>No transactions yet</h3><p>Add money to get started</p>
              <button className="btn btn-primary" style={{marginTop:12}} onClick={()=>setTab('topup')}>Add Money →</button>
            </div>
          ) : (
            <div className="wp-txn-list">{txns.slice(0,6).map((t,i)=><TxnRow key={t.id||i} t={t}/>)}</div>
          )}
        </div>
      )}

      {/* ════ ADD MONEY ════ */}
      {tab==='topup' && (
        <div className="wp-section">
          {isDemo && <div className="wp-alert wp-alert-warn">⚠️ <strong>Demo Mode:</strong> Cannot add real money. Create a free account to use your wallet.</div>}
          <div className="wp-two-col">
            <div className="card">
              <div className="card-title" style={{marginBottom:18}}>Select Amount</div>
              <div className="wp-amounts">
                {ADD_AMOUNTS.map(a=>(
                  <button key={a} className={`wp-amount-chip${addAmt===a?' active':''}`} onClick={()=>setAddAmt(a)}>
                    ₹{a.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>
              <div className="input-group" style={{marginTop:16}}>
                <label>Custom Amount</label>
                <div className="wp-prefix-input">
                  <span className="wp-prefix">₹</span>
                  <input type="number" value={addAmt} min={10} max={100000} onChange={e=>setAddAmt(Number(e.target.value))} placeholder="Enter amount"/>
                </div>
              </div>
              <div className="wp-info-note" style={{marginTop:12}}>
                ℹ️ The exact amount you add will be credited to your wallet. Spend in the shop to earn cashback.
              </div>
            </div>

            <div className="card">
              <div className="card-title" style={{marginBottom:18}}>Payment Method</div>
              <div className="wp-methods">
                {ADD_METHODS.map(m=>(
                  <button key={m.id} className={`wp-method${addMethod===m.id?' active':''}`} onClick={()=>setAddMethod(m.id)}>
                    <span className="wp-method-icon">{m.icon}</span>
                    <div className="wp-method-info">
                      <div className="wp-method-name">{m.name}</div>
                      <div className="wp-method-sub">{m.sub}</div>
                    </div>
                    <div className={`wp-method-radio${addMethod===m.id?' checked':''}`}/>
                  </button>
                ))}
              </div>
              <button className="wp-full-btn" onClick={handleTopup} disabled={!addAmt||addAmt<10||isDemo} style={{marginTop:18}}>
                {isDemo?'⚠️ Demo Mode':`Add ₹${Number(addAmt).toLocaleString('en-IN')} →`}
              </button>
              <p className="wp-secure">🔒 PIN verified · 256-bit SSL secured</p>
            </div>
          </div>
        </div>
      )}

      {/* ════ SEND MONEY ════ */}
      {tab==='send' && (
        <div className="wp-section">
          {isDemo && <div className="wp-alert wp-alert-warn">⚠️ <strong>Demo Mode:</strong> Money transfers are disabled.</div>}

          {/* Mode toggle */}
          <div className="wp-send-toggle">
            <button className={`wp-send-method-btn${sendMode==='apex'?' active':''}`} onClick={()=>{setSendMode('apex');setRecipFound(null);setRecipErr('');}}>
              <span>🏦</span> ApexFit Member
            </button>
            <button className={`wp-send-method-btn${sendMode==='upi'?' active':''}`} onClick={()=>setSendMode('upi')}>
              <span>📱</span> External UPI / Bank
            </button>
          </div>

          <div className="wp-two-col">
            {/* LEFT: Recipient */}
            <div className="card" style={{display:'flex',flexDirection:'column',gap:16}}>
              {sendMode==='apex' ? (
                <>
                  <div>
                    <div className="card-title" style={{marginBottom:6}}>Send to ApexFit Member</div>
                    <p style={{fontSize:'0.85rem',color:'var(--text-2)',lineHeight:1.5}}>
                      Enter the recipient's <strong>registered phone number</strong> (10 digits) or their exact account name. Transfers are instant and free between ApexFit wallets.
                    </p>
                  </div>

                  <div className="input-group">
                    <label>Recipient Phone / Name</label>
                    <div style={{display:'flex',gap:8}}>
                      <input
                        type="text" value={recipName}
                        onChange={e=>{setRecipName(e.target.value);setRecipFound(null);setRecipErr('');}}
                        placeholder="Phone number (9876543210) or name"
                        style={{flex:1,background:'var(--bg-input)',border:'1px solid var(--line-med)',borderRadius:'var(--r)',padding:'11px 14px',fontSize:'0.9rem',color:'var(--text)',outline:'none',fontFamily:'var(--sans)'}}
                        onKeyDown={e=>e.key==='Enter'&&lookupRecipient()}
                      />
                      <button className="btn btn-secondary" onClick={lookupRecipient} style={{flexShrink:0}}>Search</button>
                    </div>
                    {recipErr && <div style={{fontSize:'0.8rem',color:'var(--red)',fontWeight:600,marginTop:4}}>⚠️ {recipErr}</div>}
                  </div>

                  {recipFound && (
                    <div className="wp-recip-found">
                      <div className="wp-acc-avatar">{(recipFound.name || recipFound.phone || recipFound.email || 'U')[0].toUpperCase()}</div>
                      <div className="wp-acc-info">
                        <div className="wp-acc-name">{recipFound.name || recipFound.phone || recipFound.email}</div>
                        <div className="wp-acc-email">✓ Verified ApexFit Account</div>
                      </div>
                      <span style={{color:'var(--green)',fontWeight:800,fontSize:'1.1rem'}}>✓</span>
                    </div>
                  )}

                  <div className="wp-apex-info">
                    <div className="wp-apex-info-icon">ℹ️</div>
                    <div style={{fontSize:'0.8rem',color:'var(--text-2)',lineHeight:1.5}}>
                      Enter the recipient's registered phone number (preferred) or their exact account name. Transfers are instant and free between ApexFit wallets.
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <div className="card-title" style={{marginBottom:6}}>Send via UPI / Bank</div>
                    <p style={{fontSize:'0.85rem',color:'var(--text-2)',lineHeight:1.5}}>
                      Send to any UPI ID, mobile number, or bank account. Normal UPI charges may apply.
                    </p>
                  </div>
                  <div>
                    <div style={{fontSize:'0.78rem',fontWeight:700,color:'var(--text-2)',textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:10}}>
                      Choose UPI App
                    </div>
                    <div className="wp-upi-apps">
                      {UPI_APPS.map(app=>(
                        <button key={app.key} className={`wp-upi-app${selUpiApp===app.key?' selected':''}`} onClick={()=>setSelUpiApp(selUpiApp===app.key?'':app.key)}>
                          <div className="wp-upi-logo" style={{background:app.color}}>{app.letter}</div>
                          <span>{app.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Mobile Number or UPI ID</label>
                    <input type="text" value={upiId} onChange={e=>setUpiId(e.target.value)} placeholder="9876543210 or yourname@upi"/>
                    <div style={{fontSize:'0.75rem',color:'var(--text-3)',marginTop:4}}>Phone must be 10 digits starting with 6-9</div>
                  </div>
                  <div style={{fontSize:'0.78rem',color:'var(--amber)',background:'var(--amber-bg)',border:'1px solid var(--amber-line)',borderRadius:'var(--r)',padding:'10px 14px',lineHeight:1.5}}>
                    ⚠️ External UPI transfers debit your wallet but don't credit another ApexFit account.
                  </div>
                </>
              )}
            </div>

            {/* RIGHT: Amount & Send */}
            <div className="card" style={{display:'flex',flexDirection:'column',gap:16}}>
              <div className="card-title">Transfer Details</div>
              <div className="input-group">
                <label>Amount</label>
                <div className="wp-prefix-input">
                  <span className="wp-prefix">₹</span>
                  <input type="number" value={sendAmt} onChange={e=>setSendAmt(e.target.value)} placeholder="0" min={1} max={balance} style={{fontSize:'1.25rem',fontWeight:700}}/>
                </div>
                {Number(sendAmt)>balance && (
                  <span style={{fontSize:'0.8rem',color:'var(--red)',fontWeight:600}}>
                    ⚠️ Insufficient balance (₹{balance.toLocaleString('en-IN')} available)
                  </span>
                )}
              </div>
              <div className="input-group">
                <label>Note (optional)</label>
                <input type="text" value={sendNote} onChange={e=>setSendNote(e.target.value)} placeholder="e.g. For gym membership"/>
              </div>

              {Number(sendAmt)>0 && (() => {
                const tax = calcTax(dailySent, Number(sendAmt));
                const total = Number(sendAmt) + tax;
                return (
                  <div className="wp-send-summary">
                    <div className="wp-sum-row"><span>You send</span><span style={{fontFamily:'var(--mono)',fontWeight:700}}>₹{Number(sendAmt).toLocaleString('en-IN')}</span></div>
                    <div className="wp-sum-row">
                      <span>To</span>
                      <span style={{fontWeight:700}}>
                        {sendMode==='apex'
                          ? (recipFound?.name || <em style={{color:'var(--text-3)'}}>–</em>)
                          : (upiId || <em style={{color:'var(--text-3)'}}>–</em>)
                        }
                      </span>
                    </div>
                    {tax > 0 && (
                      <div className="wp-sum-row" style={{color:'var(--amber)'}}>
                        <span>Transaction tax (2%)</span>
                        <span style={{fontFamily:'var(--mono)',fontWeight:700}}>+₹{tax.toLocaleString('en-IN')}</span>
                      </div>
                    )}
                    <div className="wp-sum-divider"/>
                    <div className="wp-sum-row">
                      <span>Total deducted</span>
                      <span style={{fontFamily:'var(--mono)',fontWeight:700,color:tax>0?'var(--amber)':'var(--text)'}}>
                        ₹{total.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="wp-sum-row">
                      <span>Remaining balance</span>
                      <span style={{fontFamily:'var(--mono)',fontWeight:700,color:'var(--green)'}}>
                        ₹{Math.max(0,balance-total).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                );
              })()}

              {/* Daily limit bar */}
              <div className="wp-daily-bar-wrap">
                <div className="wp-daily-bar-label">
                  <span>Daily send used</span>
                  <span>₹{dailySent.toLocaleString('en-IN')} / ₹{DAILY_LIMIT.toLocaleString('en-IN')}</span>
                </div>
                <div className="wp-daily-bar-track">
                  <div
                    className="wp-daily-bar-fill"
                    style={{
                      width: `${Math.min(100,(dailySent/DAILY_LIMIT)*100)}%`,
                      background: dailySent >= TAX_THRESHOLD ? 'var(--amber)' : 'var(--green)',
                    }}
                  />
                </div>
                {dailySent < TAX_THRESHOLD && (
                  <div style={{fontSize:'0.7rem',color:'var(--text-3)',marginTop:4}}>
                    ₹{(TAX_THRESHOLD-dailySent).toLocaleString('en-IN')} more before 2% tax applies
                  </div>
                )}
                {dailySent >= TAX_THRESHOLD && (
                  <div style={{fontSize:'0.7rem',color:'var(--amber)',marginTop:4}}>
                    ⚠️ 2% tax applies on all sends today (exceeded ₹{TAX_THRESHOLD.toLocaleString('en-IN')} threshold)
                  </div>
                )}
              </div>

              <button
                className="wp-full-btn wp-send-btn"
                onClick={handleSend}
                style={{marginTop:'auto'}}
                disabled={
                  isDemo ||
                  !sendAmt || Number(sendAmt)<1 || Number(sendAmt)>balance ||
                  (sendMode==='apex' && !recipFound) ||
                  (sendMode==='upi'  && !upiId.trim())
                }
              >
                {isDemo?'⚠️ Demo Mode':`Send ₹${Number(sendAmt)>0?Number(sendAmt).toLocaleString('en-IN'):'0'} →`}
              </button>
              <p className="wp-secure">🔒 PIN verified · Instant transfer</p>
            </div>
          </div>
        </div>
      )}

      {/* ════ HISTORY ════ */}
      {tab==='history' && (
        <div className="wp-section">
          <div className="wp-hist-bar">
            <div>
              <div className="wp-sec-title">Transaction History</div>
              <div className="wp-hist-stats">
                <span style={{color:'var(--green)',fontFamily:'var(--mono)',fontWeight:700}}>↑ ₹{totalCredit.toLocaleString('en-IN')}</span>
                <span style={{color:'var(--red)',fontFamily:'var(--mono)',fontWeight:700}}>↓ ₹{totalDebit.toLocaleString('en-IN')}</span>
                <span style={{color:'var(--blue)',fontFamily:'var(--mono)',fontWeight:700}}># {txns.length}</span>
              </div>
            </div>
            <div className="wp-hist-controls">
              <div className="chips">
                {[{id:'all',l:'All'},{id:'credit',l:'Credits'},{id:'debit',l:'Debits'}].map(f=>(
                  <button key={f.id} className={`chip${txnFilter===f.id?' on':''}`} onClick={()=>setTxnFilter(f.id)}>{f.l}</button>
                ))}
              </div>
              {txns.length>0 && <button className="btn btn-danger btn-sm" onClick={()=>setShowConfDel(true)}>🗑️ Clear</button>}
            </div>
          </div>
          {filteredTxns.length===0 ? (
            <div className="empty" style={{padding:'48px 24px'}}>
              <div className="ico">📋</div><h3>No transactions</h3><p>Your history will appear here</p>
            </div>
          ) : (
            <div className="wp-txn-list">{filteredTxns.map((t,i)=><TxnRow key={t.id||i} t={t} full/>)}</div>
          )}
        </div>
      )}

      {/* ════ SCRATCH ════ */}
      {tab==='scratch' && (
        <div className="wp-section">
          <div className="wp-scratch-hdr">
            <div style={{display:'flex',alignItems:'center',gap:16,flex:1}}>
              <span style={{fontSize:'2.5rem'}}>🎰</span>
              <div>
                <div className="wp-sec-title">Scratch &amp; Win</div>
                <p style={{fontSize:'0.9rem',color:'var(--text-2)',marginTop:2}}>Complete fitness goals to earn cards · Win up to ₹500!</p>
              </div>
            </div>
            {!isDemo && <div className="wp-cards-badge"><div className="wp-cards-n">{cardsLeft}</div><div className="wp-cards-l">Cards Left</div></div>}
          </div>
          {isDemo ? (
            <div className="wp-alert wp-alert-warn">⚠️ <strong>Scratch &amp; Win</strong> is disabled in Demo Mode.</div>
          ) : (
            <div className="wp-slots">
              {Array.from({length:MAX_SCRATCH},(_,i)=>{
                const used = i<(Number(scratchUsed)||0);
                return (
                  <div key={i} className={`wp-slot${used?' used':''}`} onClick={used?undefined:openScratch}>
                    <div className="wp-slot-emoji">{used?'✓':'🎰'}</div>
                    <div className="wp-slot-label">{used?'Used':`Card ${i+1}`}</div>
                    {!used && <button className="btn btn-primary btn-sm" onClick={e=>{e.stopPropagation();openScratch();}}>Scratch!</button>}
                  </div>
                );
              })}
            </div>
          )}
          <div className="wp-two-col" style={{marginTop:20}}>
            <div className="card">
              <div className="card-title" style={{marginBottom:14}}>How to Earn Cards</div>
              {[{i:'⚡',t:'Complete 5 Workouts',r:'1 card'},{i:'🥗',t:'Log 7 Days Nutrition',r:'1 card'},{i:'🎯',t:'Hit Weekly Goal',r:'2 cards'},{i:'🛒',t:'Purchase ₹2000+',r:'1 card'}].map((s,i)=>(
                <div key={i} className="wp-sinfo-row">
                  <span style={{fontSize:'1.1rem'}}>{s.i}</span>
                  <span style={{flex:1,fontSize:'0.9rem',color:'var(--text-2)'}}>{s.t}</span>
                  <span style={{fontWeight:700,color:'var(--purple)',fontSize:'0.85rem'}}>{s.r}</span>
                </div>
              ))}
            </div>
            <div className="card">
              <div className="card-title" style={{marginBottom:14}}>Prize Pool</div>
              <div className="wp-prizes">{[25,50,75,100,200,500].map(p=><div key={p} className="wp-prize-chip">₹{p}</div>)}<div className="wp-prize-chip no-win">No Win</div></div>
              <p style={{fontSize:'0.8rem',color:'var(--text-3)',marginTop:12}}>Max {MAX_SCRATCH} cards/session · Prizes credited instantly</p>
            </div>
          </div>
        </div>
      )}

      {/* ════ CASHBACK ════ */}
      {tab==='cashback' && (
        <div className="wp-section">
          <div className="wp-cb-hero">
            <span style={{fontSize:'2.8rem'}}>💰</span>
            <div>
              <div className="wp-sec-title">Shop Cashback</div>
              <p style={{fontSize:'0.9rem',color:'rgba(255,255,255,0.55)',marginTop:4}}>Earn cashback automatically on every eligible purchase</p>
            </div>
          </div>
          <div className="wp-cb-list">
            {CASHBACK_RULES.map((c,i)=>(
              <div key={i} className="wp-cb-card" style={{borderColor:c.border}}>
                <div className="wp-cb-icon" style={{background:c.bg,color:c.color}}>{c.icon}</div>
                <div style={{flex:1}}>
                  <div style={{fontWeight:700,fontSize:'0.95rem',marginBottom:3}}>{c.name}</div>
                  <div style={{fontSize:'0.8rem',color:'var(--text-2)'}}>On every qualifying transaction</div>
                </div>
                <div className="wp-cb-pct" style={{color:c.color}}>{c.pct}</div>
              </div>
            ))}
          </div>
          <div className="wp-alert wp-alert-info">
            💡 Cashback is credited within 24 hours · Max ₹500 per transaction · No minimum for workout milestones
          </div>
        </div>
      )}

      {/* ════ COINS ════ */}
      {tab==='coins' && (
        <div className="wp-section">
          <div className="wp-two-col">
            <div className="wp-coins-hero">
              <div className="wp-coins-glow"/>
              <span style={{fontSize:'3.5rem',zIndex:1}}>🪙</span>
              <div className="wp-coins-number">{coins.toLocaleString()}</div>
              <div style={{fontSize:'0.85rem',color:'rgba(255,255,255,0.55)',zIndex:1}}>ApexCoins Balance</div>
              <div style={{fontSize:'1rem',color:'var(--amber)',fontWeight:700,zIndex:1}}>
                = ₹{(Math.floor(coins/100)*10).toLocaleString()} redeemable
              </div>
              <button
                className="wp-full-btn"
                style={{marginTop:18,zIndex:1,background:coins>=100&&!isDemo?'var(--amber)':undefined,color:coins>=100&&!isDemo?'#000':undefined}}
                onClick={redeemCoins} disabled={coins<100||isDemo}
              >
                {isDemo?'⚠️ Demo Mode':coins<100?`Need ${100-coins} more coins`:`Redeem ${Math.floor(coins/100)*100} → ₹${Math.floor(coins/100)*10}`}
              </button>
              <p style={{fontSize:'0.78rem',color:'rgba(255,255,255,0.3)',zIndex:1,textAlign:'center'}}>100 coins = ₹10 · Minimum 100 to redeem</p>
            </div>
            <div className="card">
              <div className="card-title" style={{marginBottom:18}}>How to Earn ApexCoins</div>
              {COIN_RATES.map((r,i)=>(
                <div key={i} className="wp-earn-row">
                  <span style={{fontSize:'1.1rem'}}>{r.icon}</span>
                  <span style={{flex:1,fontSize:'0.95rem'}}>{r.action}</span>
                  <span style={{fontFamily:'var(--mono)',fontWeight:700,color:'var(--amber)',fontSize:'0.95rem'}}>
                    +{r.coins}<small style={{color:'var(--text-3)',fontWeight:400}}> coins</small>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ════ T&C ════ */}
      {tab==='terms' && (
        <div className="wp-section">
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20,flexWrap:'wrap',gap:12}}>
            <div>
              <div className="wp-sec-title">Wallet Terms &amp; Conditions</div>
              <p style={{fontSize:'0.85rem',color:'var(--text-2)',marginTop:4}}>Key rules governing your ApexFit Wallet</p>
            </div>
            <button className="btn btn-secondary" onClick={()=>nav('/terms')}>📜 Full T&amp;C →</button>
          </div>

          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',gap:12,marginBottom:20}}>
            {[
              {ico:'💳',lbl:'Max Balance',val:`₹${MAX_BALANCE.toLocaleString('en-IN')}`,note:'Per account',color:'var(--blue)',bg:'var(--blue-bg)'},
              {ico:'📤',lbl:'Daily Send Limit',val:`₹${DAILY_LIMIT.toLocaleString('en-IN')}`,note:'Resets midnight IST',color:'var(--green)',bg:'var(--green-bg)'},
              {ico:'🧾',lbl:'Tax-free Threshold',val:`₹${TAX_THRESHOLD.toLocaleString('en-IN')}`,note:'Per day',color:'var(--amber)',bg:'var(--amber-bg)'},
              {ico:'%',lbl:'Tax Rate (excess)',val:'2%',note:'On daily excess only',color:'var(--red)',bg:'var(--red-bg)'},
              {ico:'⬆️',lbl:'Max Single Top-up',val:`₹${MAX_TOPUP.toLocaleString('en-IN')}`,note:'Per transaction',color:'var(--purple)',bg:'var(--purple-bg)'},
              {ico:'📦',lbl:'Min Send',val:'₹1',note:'Per transfer',color:'var(--teal)',bg:'var(--teal-bg)'},
            ].map((r,i)=>(
              <div key={i} style={{background:'var(--bg-raised)',border:'1px solid var(--line)',borderRadius:'var(--r-md)',padding:'14px 16px',display:'flex',gap:12,alignItems:'flex-start'}}>
                <div style={{width:36,height:36,borderRadius:'var(--r)',background:r.bg,color:r.color,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,fontSize:'1rem'}}>{r.ico}</div>
                <div>
                  <div style={{fontSize:'0.68rem',fontWeight:700,color:'var(--text-3)',textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:2}}>{r.lbl}</div>
                  <div style={{fontFamily:'var(--mono)',fontWeight:800,fontSize:'1.05rem',color:r.color}}>{r.val}</div>
                  <div style={{fontSize:'0.67rem',color:'var(--text-3)'}}>{r.note}</div>
                </div>
              </div>
            ))}
          </div>

          <div style={{background:'var(--amber-bg)',border:'1px solid var(--amber-line)',borderLeft:'4px solid var(--amber)',borderRadius:'var(--r-md)',padding:'14px 18px',marginBottom:16}}>
            <div style={{fontFamily:'var(--mono)',fontSize:'0.62rem',fontWeight:700,letterSpacing:'0.12em',color:'var(--amber)',textTransform:'uppercase',marginBottom:8}}>🧾 Daily Send Limit Status</div>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:'0.84rem',marginBottom:8}}>
              <span>Sent today</span><span style={{fontFamily:'var(--mono)',fontWeight:700}}>₹{dailySent.toLocaleString('en-IN')} / ₹{DAILY_LIMIT.toLocaleString('en-IN')}</span>
            </div>
            <div style={{height:8,background:'var(--bg-hover)',borderRadius:99,overflow:'hidden'}}>
              <div style={{height:'100%',width:`${Math.min(100,(dailySent/DAILY_LIMIT)*100)}%`,background:dailySent>=TAX_THRESHOLD?'var(--amber)':'var(--green)',borderRadius:99,transition:'width 0.4s'}} />
            </div>
            <div style={{fontSize:'0.72rem',color:'var(--text-3)',marginTop:6}}>
              {dailySent >= DAILY_LIMIT ? '🚫 Daily limit reached — resets at midnight IST' :
               dailySent >= TAX_THRESHOLD ? `⚠️ 2% tax applies on all further sends today (exceeded ₹${TAX_THRESHOLD.toLocaleString('en-IN')})` :
               `✅ ₹${(TAX_THRESHOLD-dailySent).toLocaleString('en-IN')} more before 2% tax kicks in`}
            </div>
          </div>

          {[{t:'Non-refundable Funds',b:'Money added to the wallet cannot be refunded. It can be spent or transferred to another ApexFit user.',ico:'⚠️'},
            {t:'Tax Transparency',b:'Transaction tax is shown before you confirm a transfer. It is deducted from your wallet in addition to the transfer amount.',ico:'🧾'},
            {t:'Wallet Balance Cap',b:`Your wallet cannot hold more than ₹${MAX_BALANCE.toLocaleString('en-IN')}. Cashback and scratch wins that would exceed this limit are forfeited.`,ico:'🔒'},
            {t:'PIN Security',b:'Your 4-digit PIN is required for every transaction. Never share it. ApexFit staff will never ask for your PIN.',ico:'🔐'},
            {t:'Account Deletion',b:'Deleting your account permanently removes all wallet balance, coins, and transaction history. This action is irreversible.',ico:'🗑️'},
          ].map((item,i)=>(
            <div key={i} style={{display:'flex',gap:12,padding:'12px 0',borderBottom:'1px solid var(--line-low)'}}>
              <span style={{fontSize:'1.1rem',flexShrink:0}}>{item.ico}</span>
              <div>
                <div style={{fontWeight:700,fontSize:'0.88rem',color:'var(--text)',marginBottom:3}}>{item.t}</div>
                <div style={{fontSize:'0.82rem',color:'var(--text-2)',lineHeight:1.6}}>{item.b}</div>
              </div>
            </div>
          ))}

          <div style={{marginTop:16,textAlign:'center'}}>
            <button className="wp-full-btn" style={{maxWidth:320,margin:'0 auto'}} onClick={()=>nav('/terms')}>📜 Read Full Terms &amp; Conditions</button>
            <p style={{fontSize:'0.72rem',color:'var(--text-3)',marginTop:8}}>By using this wallet you agree to all Terms &amp; Conditions</p>
          </div>
        </div>
      )}
    </div>
  );
}
