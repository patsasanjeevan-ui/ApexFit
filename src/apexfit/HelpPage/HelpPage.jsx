import { useState } from 'react';
import { useLS } from '../hooks/useLS.js';
import './HelpPage.css';

const ADMIN_EMAIL = 'psanjeevan59@gmail.com';

const CATEGORIES = [
  { id:'account',  label:'Account & Login',    icon:'👤' },
  { id:'wallet',   label:'Wallet & Payments',  icon:'💳' },
  { id:'orders',   label:'Orders & Delivery',  icon:'📦' },
  { id:'fitness',  label:'Fitness Tracking',   icon:'⚡' },
  { id:'shop',     label:'Shop & Products',    icon:'🛍️' },
  { id:'other',    label:'Other',              icon:'💬' },
];

const FAQS = [
  {
    cat: 'account',
    q: 'How do I create an account?',
    a: 'Click "Create Account" on the login page. Enter your name, email (Gmail or Outlook), phone number, and a strong password. Then choose your fitness goal and you\'re in!',
  },
  {
    cat: 'account',
    q: 'I forgot my password — what do I do?',
    a: 'Currently, passwords are stored locally. If you remember the email you signed up with, try common passwords. For a full reset, contact support via this Help page.',
  },
  {
    cat: 'account',
    q: 'How do I update my phone number or profile details?',
    a: 'Go to Profile → click "Edit" on the Profile tab. You can update your name, phone number, age, weight, height, and fitness goal. Save when done.',
  },
  {
    cat: 'wallet',
    q: 'How do I add money to my wallet?',
    a: 'Open the Wallet page → click "Add Money". Choose an amount and payment method (UPI, Card, Net Banking, or Other Wallet), then confirm with your 4-digit PIN.',
  },
  {
    cat: 'wallet',
    q: 'How do I send money to another ApexFit user?',
    a: 'Go to Wallet → Send Money → ApexFit Member. Enter the recipient\'s registered phone number or name, enter the amount, add an optional note, and confirm with your PIN.',
  },
  {
    cat: 'wallet',
    q: 'What is the default wallet PIN?',
    a: 'The default PIN is 1234. You can change it in Profile → Settings → Change Wallet PIN.',
  },
  {
    cat: 'wallet',
    q: 'What are ApexCoins and how do I earn them?',
    a: 'ApexCoins are reward points. Earn 5 coins per workout logged, 2 coins per meal, 10 coins per purchase, and 15 coins for hitting your daily goal. Coins can be redeemed as wallet credit.',
  },
  {
    cat: 'orders',
    q: 'How long does delivery take?',
    a: 'After the admin confirms your order, standard delivery takes 3–7 business days. You\'ll see the status update in My Orders.',
  },
  {
    cat: 'orders',
    q: 'My order is still "Pending" — is that normal?',
    a: 'Yes. Every order goes to the admin for review first. Once accepted, the status changes to "Confirmed" and then "Shipped". This usually happens within 24 hours.',
  },
  {
    cat: 'orders',
    q: 'Can I cancel an order?',
    a: 'You can request a cancellation via this Help page before the order is shipped. Once shipped, cancellations are not possible.',
  },
  {
    cat: 'fitness',
    q: 'How are workout calories calculated?',
    a: 'ApexFit uses MET (Metabolic Equivalent of Task) values for each exercise type, combined with your body weight and session duration to estimate calories burned.',
  },
  {
    cat: 'fitness',
    q: 'Why is my workout history not showing on the Dashboard?',
    a: 'Make sure you are logged in with the same account. Each account has its own separate history. If the issue persists, raise a support ticket here.',
  },
  {
    cat: 'shop',
    q: 'Are the products on the shop real?',
    a: 'The shop is a demonstration store. Products, prices, and images represent real-world fitness equipment and supplements for showcase purposes.',
  },
  {
    cat: 'shop',
    q: 'Can I use wallet balance to pay for orders?',
    a: 'Yes! At checkout, you can choose to pay with your ApexFit wallet balance. The amount will be deducted from your wallet and the order placed automatically.',
  },
  {
    cat: 'other',
    q: 'How do I enable Private Mode for my balance?',
    a: 'On the Dashboard or Wallet page, click the "👁 Visible" button in the wallet section. This toggles Private Mode, hiding your balance with •••••• across the app.',
  },
  {
    cat: 'other',
    q: 'Is my data safe?',
    a: 'All your data is stored locally on your device using browser localStorage. Nothing is sent to external servers. Clearing browser data will reset your account.',
  },
];

export default function HelpPage() {
  const email    = localStorage.getItem('ax_email') || '';
  const userName = localStorage.getItem('ax_user')  || 'User';
  const isDemo   = localStorage.getItem('ax_demo')  === 'yes';

  const [profile] = useLS('fw_profile', { name: userName, email, phone: '' });

  const [activeCat,  setActiveCat]  = useState('all');
  const [openFaq,    setOpenFaq]    = useState(null);
  const [tab,        setTab]        = useState('faq');
  const [toast,      setToast]      = useState('');

  // Ticket form
  const [subject,    setSubject]    = useState('');
  const [category,   setCategory]   = useState('account');
  const [message,    setMessage]    = useState('');
  const [submitting, setSubmitting] = useState(false);

  const showT = msg => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const filteredFaqs = activeCat === 'all'
    ? FAQS
    : FAQS.filter(f => f.cat === activeCat);

  const submitTicket = () => {
    if (isDemo) { showT('⚠️ Demo mode — create a real account to raise tickets'); return; }
    if (!subject.trim()) { showT('⚠️ Please enter a subject'); return; }
    if (!message.trim() || message.trim().length < 20) { showT('⚠️ Please describe your issue in at least 20 characters'); return; }

    setSubmitting(true);
    setTimeout(() => {
      const ticket = {
        id:        Date.now(),
        userEmail: profile.email || email,
        userName:  profile.name  || userName,
        phone:     profile.phone || '',
        subject:   subject.trim(),
        category,
        message:   message.trim(),
        status:    'Open',
        date:      new Date().toISOString(),
        adminReply: null,
      };
      const existing = JSON.parse(localStorage.getItem('ax_support_queries') || '[]');
      existing.unshift(ticket);
      localStorage.setItem('ax_support_queries', JSON.stringify(existing));

      setSubject(''); setMessage(''); setCategory('account');
      setSubmitting(false);
      setTab('my-tickets');
      showT('✅ Support ticket submitted! We will reply within 24 hours.');
    }, 800);
  };

  // My tickets
  const allTickets = JSON.parse(localStorage.getItem('ax_support_queries') || '[]');
  const myTickets  = allTickets.filter(t => t.userEmail === (profile.email || email));

  return (
    <div className="page hp-page fade-up">
      <div className={`toast${toast ? ' show' : ''}`}>{toast}</div>

      {/* Header */}
      <div className="ph">
        <div>
          <div className="ph-title">Help &amp; Support</div>
          <div className="ph-sub">Find answers, raise tickets, and get help from our team</div>
        </div>
      </div>

      {/* Hero banner */}
      <div className="hp-hero">
        <div className="hp-hero-icon">🛟</div>
        <div className="hp-hero-text">
          <div className="hp-hero-title">How can we help you?</div>
          <div className="hp-hero-sub">Browse FAQs or submit a support ticket — we typically respond within 24 hours</div>
        </div>
        <div className="hp-hero-contact">
          <div className="hp-contact-item">
            <span>📧</span>
            <span>{ADMIN_EMAIL}</span>
          </div>
          <div className="hp-contact-item">
            <span>⏱️</span>
            <span>Response within 24 hrs</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs" style={{ marginBottom: 24 }}>
        {[
          { id: 'faq',        label: '❓ FAQs' },
          { id: 'ticket',     label: '🎫 Submit Ticket' },
          { id: 'my-tickets', label: `📋 My Tickets (${myTickets.length})` },
        ].map(t => (
          <button key={t.id} className={`tab-btn${tab === t.id ? ' on' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── FAQs ── */}
      {tab === 'faq' && (
        <div className="hp-faq-wrap">
          {/* Category filter */}
          <div className="hp-cat-row">
            <button className={`hp-cat-btn${activeCat === 'all' ? ' on' : ''}`} onClick={() => setActiveCat('all')}>
              🌐 All Topics
            </button>
            {CATEGORIES.map(c => (
              <button key={c.id} className={`hp-cat-btn${activeCat === c.id ? ' on' : ''}`} onClick={() => setActiveCat(c.id)}>
                {c.icon} {c.label}
              </button>
            ))}
          </div>

          <div className="hp-faq-list">
            {filteredFaqs.map((faq, i) => {
              const isOpen = openFaq === i;
              return (
                <div key={i} className={`hp-faq-item${isOpen ? ' open' : ''}`} onClick={() => setOpenFaq(isOpen ? null : i)}>
                  <div className="hp-faq-q">
                    <span>{faq.q}</span>
                    <span className="hp-faq-arrow">{isOpen ? '▲' : '▼'}</span>
                  </div>
                  {isOpen && <div className="hp-faq-a">{faq.a}</div>}
                </div>
              );
            })}
          </div>

          <div className="hp-still-need">
            <div className="hp-still-icon">🙋</div>
            <div className="hp-still-title">Still need help?</div>
            <div className="hp-still-sub">Didn't find what you were looking for? Raise a support ticket and our team will get back to you.</div>
            <button className="btn btn-primary btn-lg" onClick={() => setTab('ticket')}>
              🎫 Submit a Support Ticket
            </button>
          </div>
        </div>
      )}

      {/* ── Submit Ticket ── */}
      {tab === 'ticket' && (
        <div className="hp-ticket-wrap">
          {isDemo && (
            <div className="hp-demo-alert">
              ⚠️ <strong>Demo Mode:</strong> You need a real account to submit support tickets.
            </div>
          )}
          <div className="card hp-ticket-card">
            <div className="card-title" style={{ marginBottom: 20 }}>🎫 New Support Ticket</div>

            <div className="g2" style={{ gap: 14, marginBottom: 14 }}>
              <div className="input-group">
                <label>Your Name</label>
                <input type="text" value={profile.name || userName} disabled style={{ opacity: 0.6 }} />
              </div>
              <div className="input-group">
                <label>Email</label>
                <input type="text" value={profile.email || email} disabled style={{ opacity: 0.6 }} />
              </div>
            </div>

            <div className="input-group" style={{ marginBottom: 14 }}>
              <label>Category</label>
              <select value={category} onChange={e => setCategory(e.target.value)}>
                {CATEGORIES.map(c => (
                  <option key={c.id} value={c.id}>{c.icon} {c.label}</option>
                ))}
              </select>
            </div>

            <div className="input-group" style={{ marginBottom: 14 }}>
              <label>Subject</label>
              <input
                type="text" value={subject} onChange={e => setSubject(e.target.value)}
                placeholder="Brief description of your issue"
              />
            </div>

            <div className="input-group" style={{ marginBottom: 20 }}>
              <label>Describe your issue</label>
              <textarea
                value={message} onChange={e => setMessage(e.target.value)}
                placeholder="Please describe your issue in detail. Include any error messages or steps you already tried..."
                rows={5}
              />
              <div className="hp-char-count">{message.length} chars (minimum 20)</div>
            </div>

            <button
              className="btn btn-primary btn-lg"
              style={{ alignSelf: 'flex-start' }}
              onClick={submitTicket}
              disabled={submitting || isDemo}
            >
              {submitting ? <><span className="spinner" /> Submitting...</> : '📨 Submit Ticket'}
            </button>
          </div>

          {/* Common queries */}
          <div className="hp-common-wrap">
            <div className="hp-common-title">💡 Common Issues — Quick Answers</div>
            <div className="hp-common-grid">
              {[
                { icon:'🔑', t:'Forgot password',     a:'Passwords are stored locally. Contact support for a manual reset.' },
                { icon:'💰', t:'Balance not updating', a:'Reload the page. If issue persists, clear site data and log in again.' },
                { icon:'📦', t:'Order not confirmed',  a:'Admin reviews orders within 24 hrs. Check My Orders for status.' },
                { icon:'🪙', t:'Coins not credited',   a:'Coins are credited automatically. If missing, raise a ticket.' },
                { icon:'🔒', t:'Wallet PIN forgotten', a:'Default PIN is 1234. If changed and forgotten, raise a ticket.' },
                { icon:'📱', t:'App not loading',      a:'Clear your browser cache, hard refresh (Ctrl+Shift+R) and try again.' },
              ].map((item, i) => (
                <div key={i} className="hp-common-card" onClick={() => { setSubject(item.t); setTab('ticket'); }}>
                  <div className="hp-common-icon">{item.icon}</div>
                  <div className="hp-common-t">{item.t}</div>
                  <div className="hp-common-a">{item.a}</div>
                  <div className="hp-common-link">Use as subject →</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── My Tickets ── */}
      {tab === 'my-tickets' && (
        <div className="hp-mytickets">
          {myTickets.length === 0 ? (
            <div className="empty">
              <div className="ico">🎫</div>
              <h3>No tickets yet</h3>
              <p>You haven't raised any support tickets. If you need help, submit one above.</p>
              <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setTab('ticket')}>Submit a Ticket →</button>
            </div>
          ) : (
            <div className="hp-ticket-list">
              {myTickets.map(t => (
                <div key={t.id} className={`hp-ticket-item${t.status === 'Resolved' ? ' resolved' : ''}`}>
                  <div className="hp-ticket-top">
                    <span className="hp-ticket-id">#{t.id}</span>
                    <span className={`hp-ticket-status ${t.status === 'Resolved' ? 'resolved' : 'open'}`}>
                      {t.status === 'Resolved' ? '✅ Resolved' : '⏳ Open'}
                    </span>
                    <span className="hp-ticket-cat">{CATEGORIES.find(c => c.id === t.category)?.icon} {t.category}</span>
                    <span className="hp-ticket-date">{new Date(t.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  </div>
                  <div className="hp-ticket-subject">{t.subject}</div>
                  <div className="hp-ticket-body">{t.message}</div>
                  {t.adminReply && (
                    <div className="hp-ticket-reply">
                      <div className="hp-reply-label">🛟 Admin Reply</div>
                      <div className="hp-reply-text">{t.adminReply}</div>
                      <div className="hp-reply-date">{new Date(t.repliedAt).toLocaleDateString('en-IN')}</div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
