import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/useTheme.js';
import './LoginPage.css';

const ADMIN_EMAIL = 'psanjeevan59@gmail.com';
const FITNESS_GOALS = [
  { id: 'Build Muscle',         icon: '💪', desc: 'Gain strength & size'         },
  { id: 'Lose Fat',             icon: '🔥', desc: 'Burn calories & slim down'     },
  { id: 'Improve Endurance',    icon: '🏃', desc: 'Boost stamina & cardio'        },
  { id: 'Increase Strength',    icon: '🏋️', desc: 'Lift heavier, get stronger'   },
  { id: 'Stay Active',          icon: '⚡', desc: 'General fitness & wellness'    },
  { id: 'Athletic Performance', icon: '🏆', desc: 'Sport-specific training'       },
];

const DEMO_RESTRICTIONS = [
  { icon: '💳', text: 'Wallet locked at ₹0'  },
  { icon: '🛒', text: 'Cannot purchase'       },
  { icon: '🎰', text: 'Scratch & Win off'     },
  { icon: '✏️', text: 'Profile read-only'     },
  { icon: '📦', text: 'No real orders'        },
];

function validateEmail(email) {
  const e = email.trim().toLowerCase();
  if (!e) return 'Email is required.';
  if (!e.endsWith('@gmail.com') && !e.endsWith('@outlook.com')) {
    return 'Email must end with @gmail.com or @outlook.com';
  }
  if (e.length < 10) return 'Enter a valid email address.';
  return '';
}

function validatePassword(pass) {
  if (!pass) return 'Password is required.';
  if (pass.length < 8) return 'Password must be at least 8 characters.';
  if (!/[A-Z]/.test(pass)) return 'Must contain at least one uppercase letter (A–Z).';
  if (!/[a-z]/.test(pass)) return 'Must contain at least one lowercase letter (a–z).';
  if (!/[0-9]/.test(pass)) return 'Must contain at least one number (0–9).';
  const specialChars = `!@#$%^&*()-_=+[]{};':"\\|,.<>/?\`~`;
  if (!pass.split('').some(ch => specialChars.includes(ch))) {
    return 'Must contain at least one special character (!@#$%^&* etc).';
  }
  return '';
}

function validatePhone(phone) {
  const digits = (phone || '').replace(/\D/g, '');
  if (!digits) return 'Phone number is required.';
  if (digits.length !== 10) return 'Phone number must be exactly 10 digits.';
  if (!/^[6-9]/.test(digits)) return 'Phone number must start with 6, 7, 8, or 9.';
  return '';
}

function PasswordStrength({ pass }) {
  if (!pass) return null;
  let score = 0;
  if (pass.length >= 8)       score++;
  if (/[A-Z]/.test(pass))    score++;
  if (/[a-z]/.test(pass))    score++;
  if (/[0-9]/.test(pass))    score++;
  if (/[^A-Za-z0-9]/.test(pass)) score++;
  const labels  = ['', 'Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];
  const colours = ['', '#FF5B72', '#FF8C00', '#FFBE2E', '#22D37D', '#0DD9C5'];
  return (
    <div style={{ marginTop: 2 }}>
      <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
        {[1,2,3,4,5].map(i => (
          <div key={i} style={{
            flex: 1, height: 4, borderRadius: 2,
            background: i <= score ? colours[score] : 'var(--line-med)',
            transition: 'background 0.3s',
          }} />
        ))}
      </div>
      <div style={{ fontSize: '0.72rem', color: colours[score], fontWeight: 700 }}>{labels[score]}</div>
      <div style={{ fontSize: '0.68rem', color: 'var(--text-3)', marginTop: 2, lineHeight: 1.4 }}>
        Must have: uppercase · lowercase · number · special character · 8+ chars
      </div>
    </div>
  );
}

export default function LoginPage() {
  const nav = useNavigate();
  const [mode, setMode]   = useState('login');
  const [step, setStep]   = useState(1);
  const [form, setForm]   = useState({ name: '', email: '', pass: '', phone: '', mission: '' });
  const [err,  setErr]    = useState('');
  const [info, setInfo]   = useState(''); // green info messages
  const [busy, setBusy]   = useState(false);
  const [showP, setShowP] = useState(false);
  const { theme, toggle } = useTheme();

  const set = k => e => {
    setForm(f => ({ ...f, [k]: e.target.value }));
    setErr(''); setInfo('');
  };

  const switchMode = m => {
    setMode(m); setStep(1); setErr(''); setInfo('');
    setForm({ name: '', email: '', pass: '', phone: '', mission: '' });
  };

  /* ── Register Step 1 → Step 2 ── */
  const nextStep = () => {
    setErr(''); setInfo('');
    if (!form.name.trim() || form.name.trim().length < 2)
      return setErr('Enter your full name (at least 2 characters).');
    const eErr = validateEmail(form.email);
    if (eErr) return setErr(eErr);

    // Prevent admin email from registering as user
    if (form.email.trim().toLowerCase() === ADMIN_EMAIL)
      return setErr('This email cannot be used to create a user account.');

    // Check if account already exists — show helpful message
    const accounts = JSON.parse(localStorage.getItem('ax_accounts') || '[]');
    if (accounts.find(a => a.email === form.email.trim().toLowerCase())) {
      setErr('');
      setInfo('✅ An account with this email already exists. Switch to Sign In to log in.');
      return;
    }

    const pErr = validatePassword(form.pass);
    if (pErr) return setErr(pErr);
    const phErr = validatePhone(form.phone);
    if (phErr) return setErr(phErr);
    setStep(2);
  };

  /* ── Login Submit ── */
  const submitLogin = () => {
    setErr(''); setInfo('');
    const email = form.email.trim().toLowerCase();

    // Block admin login from user portal
    if (email === ADMIN_EMAIL) {
      setErr('Admin accounts must use the dedicated Admin Panel. Click "🔐 Admin Access" below.');
      return;
    }

    const eErr = validateEmail(email);
    if (eErr) return setErr(eErr);
    if (!form.pass) return setErr('Enter your password.');

    setBusy(true);
    setTimeout(() => {
      const accounts = JSON.parse(localStorage.getItem('ax_accounts') || '[]');
      const found    = accounts.find(a => a.email === email);

      if (!found) {
        setBusy(false);
        setErr('');
        setInfo('No account found with this email. Please create an account first.');
        return;
      }
      if (found.pass !== form.pass) {
        setBusy(false);
        return setErr('Incorrect password. Please try again.');
      }

      localStorage.setItem('ax_auth',  'ok');
      localStorage.setItem('ax_demo',  'no');
      localStorage.setItem('ax_user',  found.name);
      localStorage.setItem('ax_email', found.email);

      const profileKey = `fw_profile:${found.email}`;
      if (!localStorage.getItem(profileKey)) {
        localStorage.setItem(profileKey, JSON.stringify({
          name: found.name,
          handle: '@' + found.name.toLowerCase().replace(/\s+/g, ''),
          email: found.email,
          phone: found.phone || '',
          age: '', weight: '', height: '',
          goal: found.mission || 'Build Muscle',
          level: 'Intermediate',
        }));
      }
      nav('/dashboard');
    }, 700);
  };

  /* ── Register Submit ── */
  const submitRegister = () => {
    setErr(''); setInfo('');
    if (!form.mission) return setErr('Please select your fitness mission to continue.');
    setBusy(true);
    setTimeout(() => {
      const email    = form.email.trim().toLowerCase();
      const accounts = JSON.parse(localStorage.getItem('ax_accounts') || '[]');

      if (accounts.find(a => a.email === email)) {
        setBusy(false);
        setErr('');
        setInfo('✅ Account already exists. Please Sign In instead.');
        return;
      }

      const phone = form.phone.replace(/\D/g, '');
      accounts.push({ name: form.name.trim(), email, pass: form.pass, phone, mission: form.mission });
      localStorage.setItem('ax_accounts', JSON.stringify(accounts));

      localStorage.setItem('ax_auth',  'ok');
      localStorage.setItem('ax_demo',  'no');
      localStorage.setItem('ax_user',  form.name.trim());
      localStorage.setItem('ax_email', email);

      localStorage.setItem(`fw_profile:${email}`, JSON.stringify({
        name: form.name.trim(),
        handle: '@' + form.name.trim().toLowerCase().replace(/\s+/g, ''),
        email, phone,
        age: '', weight: '', height: '',
        goal: form.mission, level: 'Intermediate',
      }));

      localStorage.setItem(`fw_wallet:${email}`, JSON.stringify({ balance: 0, coins: 0 }));
      nav('/dashboard');
    }, 700);
  };

  /* ── Demo ── */
  const demo = () => {
    setBusy(true);
    setTimeout(() => {
      localStorage.setItem('ax_auth',  'ok');
      localStorage.setItem('ax_demo',  'yes');
      localStorage.setItem('ax_user',  'Demo Athlete');
      localStorage.setItem('ax_email', 'demo@apexfit.app');
      nav('/dashboard');
    }, 400);
  };

  return (
    <div className="lp">
      {/* ── Left Panel ── */}
      <div className="lp-left">
        <div className="lp-left-content">
          <div className="lp-mark">
            <div className="lp-mark-logo">
              <img 
                src="/training_section_images/apexfitlogo.png" 
                alt="ApexFit Logo" 
                style={{width: '44px', height: '44px', objectFit: 'contain'}}
              />
            </div>
            APEXFIT
          </div>
          <div className="lp-theme-row">
            <button type="button" className="lp-theme-btn" onClick={toggle}>
              {theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'}
            </button>
          </div>
          <div>
            <div className="lp-eyebrow">Your fitness companion</div>
            <h1 className="lp-h1">Train smarter.<br/><em>Live stronger.</em></h1>
            <p className="lp-desc">Everything you need to build your best body — workouts, nutrition, gear, and rewards — in one beautifully designed platform.</p>
          </div>
          <div className="lp-feat-list">
            {[
              { icon:'⚡', t:'Smart Training',        d:'Calorie-based workout recommendations'        },
              { icon:'🥗', t:'Nutrition Engine',      d:'Track macros with 50+ Indian & global foods'  },
              { icon:'💳', t:'Wallet & Payments',     d:'Per-account wallet · PIN secured · peer transfer' },
              { icon:'🛍️', t:'Gear Store',            d:'Premium fitness equipment & supplements'       },
              { icon:'⏳', t:'Limited-Time Offers',    d:'Flash deals, promo codes, and daily store discounts' },
              { icon:'🌙', t:'Light & Dark Mode',      d:'Switch the app theme right from login'         },
            ].map((f, i) => (
              <div key={i} className="lp-feat">
                <div className="lp-feat-icon">{f.icon}</div>
                <div>
                  <div className="lp-feat-t">{f.t}</div>
                  <div className="lp-feat-d">{f.d}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="lp-stats">
            {[['80K+','Athletes'],['4.9★','Rating'],['₹3Cr+','Rewards']].map(([v, l]) => (
              <div key={l} className="lp-stat">
                <strong>{v}</strong><span>{l}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="lp-grid-deco" aria-hidden="true" />
      </div>

      {/* ── Right Panel ── */}
      <div className="lp-right">
        <div className="lp-form-wrap">

          <div className="lp-toggle-row">
            <button className={mode === 'login'    ? 'on' : ''} onClick={() => switchMode('login')}>Sign In</button>
            <button className={mode === 'register' ? 'on' : ''} onClick={() => switchMode('register')}>Create Account</button>
          </div>

          {/* ════ LOGIN ════ */}
          {mode === 'login' && (
            <>
              <div className="lp-form-head">
                <h2>Welcome back 👋</h2>
                <p>Sign in to continue your fitness journey</p>
              </div>
              <div className="input-group">
                <label>Email</label>
                <input
                  type="email" value={form.email} onChange={set('email')}
                  placeholder="you@gmail.com or you@outlook.com" autoFocus
                />
              </div>
              <div className="input-group">
                <label>Password</label>
                <div className="lp-pass">
                  <input
                    type={showP ? 'text' : 'password'} value={form.pass} onChange={set('pass')}
                    placeholder="Your password" onKeyDown={e => e.key === 'Enter' && submitLogin()}
                  />
                  <button className="lp-eye" onClick={() => setShowP(v => !v)} type="button">
                    {showP ? '🙈' : '👁'}
                  </button>
                </div>
              </div>

              {err  && <div className="lp-err">{err}</div>}
              {info && <div className="lp-info">{info}</div>}

              <button className="lp-submit" onClick={submitLogin} disabled={busy}>
                {busy ? <span className="spinner"/> : 'Sign In →'}
              </button>
              <p className="lp-switch-hint">
                Don't have an account?{' '}
                <button onClick={() => switchMode('register')}>Create one free →</button>
              </p>
            </>
          )}

          {/* ════ REGISTER STEP 1 ════ */}
          {mode === 'register' && step === 1 && (
            <>
              <div className="lp-form-head">
                <h2>Join ApexFit 🚀</h2>
                <p>Start your transformation today — Step 1 of 2</p>
              </div>
              <div className="lp-step-indicator">
                <div className="lp-step-item on"><div className="lp-step-num">1</div><span>Account</span></div>
                <div className="lp-step-line"/>
                <div className="lp-step-item"><div className="lp-step-num">2</div><span>Mission</span></div>
              </div>

              <div className="input-group">
                <label>Full Name</label>
                <input value={form.name} onChange={set('name')} placeholder="e.g. Rahul Sharma" autoFocus />
              </div>

              <div className="input-group">
                <label>Email</label>
                <input type="email" value={form.email} onChange={set('email')} placeholder="you@gmail.com or you@outlook.com" />
                <div className="lp-field-hint">Must end with @gmail.com or @outlook.com</div>
              </div>

              <div className="input-group">
                <label>Password</label>
                <div className="lp-pass">
                  <input
                    type={showP ? 'text' : 'password'} value={form.pass} onChange={set('pass')}
                    placeholder="Create a strong password"
                    onKeyDown={e => e.key === 'Enter' && nextStep()}
                  />
                  <button className="lp-eye" onClick={() => setShowP(v => !v)} type="button">
                    {showP ? '🙈' : '👁'}
                  </button>
                </div>
                <PasswordStrength pass={form.pass} />
              </div>

              <div className="input-group">
                <label>Phone Number</label>
                <div className="lp-phone-wrap">
                  <span className="lp-phone-prefix">+91</span>
                  <input
                    type="tel" value={form.phone}
                    onChange={e => { const d = e.target.value.replace(/\D/g,'').slice(0,10); setForm(f=>({...f,phone:d})); setErr(''); setInfo(''); }}
                    placeholder="9876543210"
                    maxLength={10}
                    onKeyDown={e => e.key === 'Enter' && nextStep()}
                  />
                </div>
                <div className="lp-field-hint">10 digits · must start with 6, 7, 8 or 9</div>
              </div>

              {err  && <div className="lp-err">{err}</div>}
              {info && <div className="lp-info">{info}
                <button style={{marginLeft:8,background:'none',border:'none',color:'var(--brand)',fontWeight:700,cursor:'pointer',fontFamily:'var(--sans)',fontSize:'0.88rem'}} onClick={()=>switchMode('login')}>Sign In →</button>
              </div>}

              <button className="lp-submit" onClick={nextStep}>
                Next: Choose Your Mission →
              </button>
              <p className="lp-switch-hint">
                Already have an account?{' '}
                <button onClick={() => switchMode('login')}>Sign in →</button>
              </p>
            </>
          )}

          {/* ════ REGISTER STEP 2 ════ */}
          {mode === 'register' && step === 2 && (
            <>
              <div className="lp-form-head">
                <h2>What's your mission? 🎯</h2>
                <p>We'll personalise your training around your goal — Step 2 of 2</p>
              </div>
              <div className="lp-step-indicator">
                <div className="lp-step-item done"><div className="lp-step-num">✓</div><span>Account</span></div>
                <div className="lp-step-line active"/>
                <div className="lp-step-item on"><div className="lp-step-num">2</div><span>Mission</span></div>
              </div>
              <div className="lp-mission-grid">
                {FITNESS_GOALS.map(g => (
                  <button
                    key={g.id}
                    className={`lp-mission-card${form.mission === g.id ? ' on' : ''}`}
                    onClick={() => setForm(f => ({ ...f, mission: g.id }))}
                    type="button"
                  >
                    <div className="lp-mission-icon">{g.icon}</div>
                    <div className="lp-mission-label">{g.id}</div>
                    <div className="lp-mission-desc">{g.desc}</div>
                    {form.mission === g.id && <div className="lp-mission-check">✓</div>}
                  </button>
                ))}
              </div>
              {err && <div className="lp-err">{err}</div>}
              <div className="lp-reg-actions">
                <button className="lp-back-btn" onClick={() => { setStep(1); setErr(''); setInfo(''); }}>← Back</button>
                <button className="lp-submit lp-submit-flex" onClick={submitRegister} disabled={busy || !form.mission}>
                  {busy ? <span className="spinner"/> : 'Create Account →'}
                </button>
              </div>
            </>
          )}

          <div className="lp-or"><span>or try with limited access</span></div>

          <div className="lp-try-demo-section">
            <button className="lp-demo-btn-single" onClick={demo} disabled={busy}>
              {busy ? <span className="spinner"/> : (
                <>
                  <span className="lp-demo-btn-icon">⚡</span>
                  <div className="lp-demo-btn-text">
                    <span className="lp-demo-btn-label">Try Demo Mode</span>
                    <span className="lp-demo-btn-sub">Limited access · No account needed</span>
                  </div>
                  <span className="lp-demo-btn-arrow">→</span>
                </>
              )}
            </button>
            <div className="lp-demo-limits">
              {DEMO_RESTRICTIONS.map((r, i) => (
                <span key={i} className="lp-demo-limit-chip"><span>{r.icon}</span>{r.text}</span>
              ))}
            </div>
          </div>

          <p className="lp-fine">By continuing you agree to ApexFit's Terms of Service and Privacy Policy.</p>
          
          <div className="lp-admin-access">
            <a href="/admin" className="lp-admin-btn">
              <span className="lp-admin-btn-icon">🔐</span>
              <span>Admin Panel Access</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
