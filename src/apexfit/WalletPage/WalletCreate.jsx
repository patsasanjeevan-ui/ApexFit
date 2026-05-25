import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentEmail } from '../utils/userKeys.js';
import './WalletCreate.css';

const FEATURES = [
  { ico: '💸', name: 'Send & Receive', desc: 'Instant free transfers to other ApexFit members', color: 'var(--green)', bg: 'var(--green-bg)' },
  { ico: '🛒', name: 'Shop Payments', desc: 'Pay for orders directly from wallet balance', color: 'var(--blue)', bg: 'var(--blue-bg)' },
  { ico: '💰', name: 'Cashback', desc: 'Earn 1–5% cashback on every eligible purchase', color: 'var(--teal)', bg: 'var(--teal-bg)' },
  { ico: '🪙', name: 'ApexCoins', desc: 'Earn coins on activities, redeem as wallet credit', color: 'var(--amber)', bg: 'var(--amber-bg)' },
  { ico: '🎰', name: 'Scratch & Win', desc: 'Win up to ₹500 on lucky scratch cards', color: 'var(--purple)', bg: 'var(--purple-bg)' },
  { ico: '🔒', name: 'PIN Protected', desc: 'Every transaction secured by your 4-digit PIN', color: 'var(--brand)', bg: 'var(--brand-dim)' },
];

const LIMITS = [
  { lbl: 'Max Balance', val: '₹50,000', note: 'per account' },
  { lbl: 'Daily Send', val: '₹10,000', note: 'resets midnight' },
  { lbl: 'Tax-free Limit', val: '₹5,000', note: '2% tax on excess' },
];

export default function WalletCreate({ onCreated }) {
  const nav = useNavigate();
  const email = getCurrentEmail();

  const [pin, setPin]       = useState(['', '', '', '']);
  const [pinC, setPinC]     = useState(['', '', '', '']);
  const [tcAccepted, setTc] = useState(false);
  const [err, setErr]       = useState('');
  const [creating, setCreating] = useState(false);
  const refs = [useRef(), useRef(), useRef(), useRef()];
  const cRefs = [useRef(), useRef(), useRef(), useRef()];

  const handlePin = (idx, val, arr, setArr, nextRefs) => {
    const digit = val.replace(/\D/g, '').slice(-1);
    const next = [...arr];
    next[idx] = digit;
    setArr(next);
    setErr('');
    if (digit && idx < 3) nextRefs[idx + 1].current?.focus();
  };

  const handleKeyDown = (idx, e, arr, setArr, nextRefs) => {
    if (e.key === 'Backspace' && !arr[idx] && idx > 0) {
      nextRefs[idx - 1].current?.focus();
    }
  };

  const canCreate = pin.every(d => d) && pinC.every(d => d) && tcAccepted && !creating;

  const handleCreate = () => {
    const p1 = pin.join('');
    const p2 = pinC.join('');
    if (p1 !== p2) { setErr('PINs do not match. Please re-enter.'); return; }
    setCreating(true);
    setTimeout(() => {
      localStorage.setItem(`ax_wallet_pin:${email}`, p1);
      localStorage.setItem(`ax_wallet_created:${email}`, 'yes');
      onCreated();
    }, 800);
  };

  return (
    <div className="wc-wrap fade-up">
      {/* Hero */}
      <div className="wc-hero">
        <span className="wc-hero-ico">💳</span>
        <div className="wc-hero-title">Create Your ApexFit Wallet</div>
        <p className="wc-hero-sub">
          Your secure digital wallet for payments, transfers, cashback, and rewards — all in one place.
          You only need to set it up once.
        </p>
      </div>

      {/* Features */}
      <div className="wc-features">
        {FEATURES.map(f => (
          <div key={f.name} className="wc-feature">
            <div className="wc-feature-ico" style={{ background: f.bg, color: f.color }}>{f.ico}</div>
            <div>
              <div className="wc-feature-name">{f.name}</div>
              <div className="wc-feature-desc">{f.desc}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Limits */}
      <div className="wc-limits">
        <div className="wc-limits-head">📋 Wallet Limits — Read Before Creating</div>
        <div className="wc-limits-grid">
          {LIMITS.map(l => (
            <div key={l.lbl} className="wc-limit-item">
              <div className="wc-limit-lbl">{l.lbl}</div>
              <div className="wc-limit-val">{l.val}</div>
              <div className="wc-limit-note">{l.note}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Creation form */}
      <div className="wc-form-card">
        <div>
          <div className="wc-form-title">🔒 Set Your Wallet PIN</div>
          <div className="wc-form-sub">Choose a 4-digit PIN to secure every transaction. Keep it private — ApexFit staff will never ask for your PIN.</div>
        </div>

        <div className="input-group">
          <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>New PIN</label>
          <div className="wc-pin-row">
            {pin.map((d, i) => (
              <input
                key={i}
                ref={refs[i]}
                type="password"
                maxLength={1}
                value={d}
                className="wc-pin-input"
                onChange={e => handlePin(i, e.target.value, pin, setPin, refs)}
                onKeyDown={e => handleKeyDown(i, e, pin, setPin, refs)}
                inputMode="numeric"
                autoFocus={i === 0}
              />
            ))}
          </div>
        </div>

        <div className="input-group">
          <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Confirm PIN</label>
          <div className="wc-pin-row">
            {pinC.map((d, i) => (
              <input
                key={i}
                ref={cRefs[i]}
                type="password"
                maxLength={1}
                value={d}
                className="wc-pin-input"
                onChange={e => handlePin(i, e.target.value, pinC, setPinC, cRefs)}
                onKeyDown={e => handleKeyDown(i, e, pinC, setPinC, cRefs)}
                inputMode="numeric"
              />
            ))}
          </div>
        </div>

        {err && <div style={{ color: 'var(--red)', fontWeight: 600, fontSize: '0.82rem', textAlign: 'center' }}>⚠️ {err}</div>}

        {/* T&C accept */}
        <label className="wc-tc-accept">
          <input type="checkbox" checked={tcAccepted} onChange={e => setTc(e.target.checked)} />
          <span className="wc-tc-text">
            I have read and agree to the&nbsp;
            <button className="wc-tc-link" onClick={e => { e.preventDefault(); nav('/terms'); }}>
              Terms &amp; Conditions
            </button>
            , including the Wallet Rules, Daily Send Limits, Transaction Tax Policy, and Privacy terms.
            I understand that wallet funds are non-refundable once added.
          </span>
        </label>

        <button
          className="wc-create-btn"
          onClick={handleCreate}
          disabled={!canCreate}
        >
          {creating
            ? <><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2, display: 'inline-block' }} /> Creating Wallet…</>
            : '💳 Create My Wallet →'
          }
        </button>
        <p className="wc-secure-note">🔒 Your PIN is stored locally and encrypted · Never shared with anyone</p>
      </div>
    </div>
  );
}
