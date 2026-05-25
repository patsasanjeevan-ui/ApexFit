import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './TermsPage.css';

const SECTIONS = [
  {
    id: 'general',
    icon: '📋',
    num: '01',
    title: 'General Terms of Use',
    color: 'var(--blue)',
    bg: 'var(--blue-bg)',
    content: (
      <>
        <p className="tc-p">
          Welcome to <strong>ApexFit</strong>. By accessing or using our platform — including the website,
          mobile application, Fitness Tracker, Nutrition Logger, Shop, and Wallet — you agree to be bound
          by these Terms and Conditions. If you do not agree with any part of these terms, you must
          discontinue use of the platform immediately.
        </p>
        <ul className="tc-list">
          <li>You must be at least 18 years of age (or 13 years with parental consent) to create an account.</li>
          <li>You are responsible for maintaining the confidentiality of your login credentials and wallet PIN.</li>
          <li>One account per person. Creating multiple accounts to gain unfair advantages is prohibited.</li>
          <li>ApexFit reserves the right to suspend or permanently ban accounts that violate these terms.</li>
          <li>We reserve the right to update these terms at any time. Continued use constitutes acceptance.</li>
          <li>All content on this platform — including text, images, and software — is owned by ApexFit and protected by applicable intellectual property laws.</li>
        </ul>
        <div className="tc-highlight info">
          <span className="tc-highlight-ico">ℹ️</span>
          <span>Last updated: May 2025. These terms apply to all users across India. For users outside India, additional local regulations may apply.</span>
        </div>
      </>
    ),
  },
  {
    id: 'account',
    icon: '👤',
    num: '02',
    title: 'Account & Registration',
    color: 'var(--purple)',
    bg: 'var(--purple-bg)',
    content: (
      <>
        <p className="tc-p">
          Creating an ApexFit account is free. You must provide accurate, complete, and current information.
          ApexFit is not liable for any loss arising from inaccurate account information.
        </p>
        <ul className="tc-list">
          <li>Accounts are non-transferable. You may not sell, lend, or share your account with any third party.</li>
          <li>You are solely responsible for all activity that occurs under your account.</li>
          <li>ApexFit uses email-based identification. Ensure your registered email is active and accessible.</li>
          <li>Demo Mode accounts have restricted access and cannot use financial features.</li>
          <li>Deleting your account will permanently erase your wallet balance, transaction history, and earned coins with no refund.</li>
        </ul>
        <div className="tc-highlight warn">
          <span className="tc-highlight-ico">⚠️</span>
          <span><strong>Important:</strong> ApexFit staff will never ask for your wallet PIN or OTP. Do not share these with anyone.</span>
        </div>
      </>
    ),
  },
  {
    id: 'wallet',
    icon: '💳',
    num: '03',
    title: 'Wallet Terms & Rules',
    color: 'var(--green)',
    bg: 'var(--green-bg)',
    content: (
      <>
        <p className="tc-p">
          The ApexFit Wallet is a prepaid digital payment instrument that allows you to store funds,
          make purchases within the platform, and transfer money to other ApexFit users.
          It is <strong>not a bank account</strong> and is not insured by any government deposit protection scheme.
        </p>

        <div className="tc-rules-grid">
          <div className="tc-rule-card">
            <div className="tc-rule-label">Maximum Balance</div>
            <div className="tc-rule-val">₹50,000</div>
            <div className="tc-rule-note">Per account at any time</div>
          </div>
          <div className="tc-rule-card">
            <div className="tc-rule-label">Daily Send Limit</div>
            <div className="tc-rule-val">₹10,000</div>
            <div className="tc-rule-note">Resets at midnight IST</div>
          </div>
          <div className="tc-rule-card">
            <div className="tc-rule-label">Single Top-up Max</div>
            <div className="tc-rule-val">₹10,000</div>
            <div className="tc-rule-note">Per transaction</div>
          </div>
          <div className="tc-rule-card">
            <div className="tc-rule-label">Minimum Send</div>
            <div className="tc-rule-val">₹1</div>
            <div className="tc-rule-note">Per transfer</div>
          </div>
          <div className="tc-rule-card">
            <div className="tc-rule-label">Tax-free Daily Threshold</div>
            <div className="tc-rule-val">₹5,000</div>
            <div className="tc-rule-note">Sends up to this are free</div>
          </div>
          <div className="tc-rule-card">
            <div className="tc-rule-label">Transaction Tax Rate</div>
            <div className="tc-rule-val">2%</div>
            <div className="tc-rule-note">On daily send excess only</div>
          </div>
        </div>

        <ul className="tc-list">
          <li>A wallet must be explicitly created by the user. It is not activated automatically on account creation.</li>
          <li>Wallet creation requires acceptance of these Wallet Terms and setting a 4-digit security PIN.</li>
          <li>Your PIN is stored locally and encrypted. ApexFit does not have access to your PIN.</li>
          <li>Wallet funds may only be used within the ApexFit ecosystem (shop, peer transfers, cashback redemption).</li>
          <li>ApexFit Wallets cannot be directly linked to external bank accounts for withdrawals in Demo mode.</li>
        </ul>

        <div className="tc-highlight warn">
          <span className="tc-highlight-ico">⚠️</span>
          <span><strong>Wallet balance is non-refundable</strong> once added. Funds can be spent in-app or transferred to another ApexFit user.</span>
        </div>
      </>
    ),
  },
  {
    id: 'tax',
    icon: '🧾',
    num: '04',
    title: 'Transaction Tax Policy',
    color: 'var(--amber)',
    bg: 'var(--amber-bg)',
    content: (
      <>
        <p className="tc-p">
          To maintain the sustainability of our free peer-to-peer transfer service, ApexFit applies a
          <strong> 2% platform fee (referred to as "transaction tax")</strong> on the portion of daily
          outgoing transfers that exceeds ₹5,000 per calendar day (midnight to midnight, IST).
        </p>

        <div className="tc-highlight info">
          <span className="tc-highlight-ico">📌</span>
          <span>The tax applies only to the <strong>excess amount above ₹5,000 sent per day</strong>, not to the entire transfer.</span>
        </div>

        <div className="tc-tax-example">
          <div className="tc-tax-title">📊 Tax Calculation Example — Scenario A</div>
          <div className="tc-tax-row"><span>Already sent today</span><span className="tc-tax-val">₹4,000</span></div>
          <div className="tc-tax-row"><span>You want to send now</span><span className="tc-tax-val">₹2,000</span></div>
          <div className="tc-tax-row"><span>Tax-free daily limit</span><span className="tc-tax-val">₹5,000</span></div>
          <div className="tc-tax-row"><span>Excess over limit</span><span className="tc-tax-val amber">₹1,000</span></div>
          <div className="tc-tax-row"><span>Tax (2% of ₹1,000)</span><span className="tc-tax-val red">₹20</span></div>
          <div className="tc-tax-row total"><span>Total deducted from wallet</span><span className="tc-tax-val green">₹2,020</span></div>
        </div>

        <div className="tc-tax-example">
          <div className="tc-tax-title">📊 Tax Calculation Example — Scenario B (First transfer of the day)</div>
          <div className="tc-tax-row"><span>Already sent today</span><span className="tc-tax-val">₹0</span></div>
          <div className="tc-tax-row"><span>You want to send now</span><span className="tc-tax-val">₹3,000</span></div>
          <div className="tc-tax-row"><span>Tax-free daily limit</span><span className="tc-tax-val">₹5,000</span></div>
          <div className="tc-tax-row"><span>Excess over limit</span><span className="tc-tax-val amber">₹0</span></div>
          <div className="tc-tax-row"><span>Tax</span><span className="tc-tax-val">₹0</span></div>
          <div className="tc-tax-row total"><span>Total deducted from wallet</span><span className="tc-tax-val green">₹3,000</span></div>
        </div>

        <ul className="tc-list">
          <li>The daily counter resets at <strong>00:00:00 IST</strong> every calendar day.</li>
          <li>Tax is always rounded up to the nearest rupee (minimum ₹1 if tax applies).</li>
          <li>Tax deducted is non-refundable and is shown clearly before you confirm a transfer.</li>
          <li>The daily limit of ₹10,000 includes the principal amount only (not the tax).</li>
          <li>Tax does not apply to money received, cashback, coin redemptions, or scratch card wins.</li>
          <li>ApexFit reserves the right to revise the tax rate with 7 days' prior notice to users.</li>
        </ul>

        <div className="tc-highlight danger">
          <span className="tc-highlight-ico">🚫</span>
          <span>Attempting to circumvent the daily limit (e.g., by splitting transfers across multiple accounts) is a violation of these terms and may result in account suspension.</span>
        </div>
      </>
    ),
  },
  {
    id: 'shop',
    icon: '🛒',
    num: '05',
    title: 'Shop & Orders',
    color: 'var(--teal)',
    bg: 'var(--teal-bg)',
    content: (
      <>
        <p className="tc-p">
          The ApexFit shop is a simulated marketplace for fitness equipment, supplements, and accessories.
          All prices are displayed in Indian Rupees (₹) inclusive of applicable taxes.
        </p>
        <ul className="tc-list">
          <li>A maximum of <strong>10 units</strong> of any single product can be added per order.</li>
          <li>Product images are for illustration purposes. Actual products may vary slightly.</li>
          <li>Discount codes (coupons) are single-use per account and cannot be combined.</li>
          <li>Free delivery applies to orders above ₹999. Orders below attract a ₹99 delivery fee.</li>
          <li>Cash on Delivery (COD) orders attract an additional ₹49 delivery fee and ₹25 COD handling charge.</li>
          <li>Orders can be cancelled within 2 hours of placement. After dispatch, cancellation is not possible.</li>
          <li>Refunds for eligible returns are processed within 5–7 business days to your ApexFit Wallet.</li>
        </ul>
        <div className="tc-highlight success">
          <span className="tc-highlight-ico">🪙</span>
          <span>Every purchase earns ApexCoins. Collect 100 coins to redeem ₹10 in wallet credit.</span>
        </div>
      </>
    ),
  },
  {
    id: 'fitness',
    icon: '🏋️',
    num: '06',
    title: 'Fitness & Nutrition Data',
    color: 'var(--brand)',
    bg: 'var(--brand-dim)',
    content: (
      <>
        <p className="tc-p">
          ApexFit provides fitness tracking, workout recommendations, and nutrition logging tools for
          informational and motivational purposes only. The content is <strong>not a substitute for professional
          medical advice</strong>, diagnosis, or treatment.
        </p>
        <ul className="tc-list">
          <li>Always consult a qualified physician or certified fitness professional before starting any new exercise or diet programme.</li>
          <li>Calorie and nutritional estimates provided are approximate and may not be accurate for all individuals.</li>
          <li>ApexFit is not liable for any injury, illness, or adverse outcomes resulting from following in-app exercise or nutrition guidance.</li>
          <li>Your fitness and nutrition data is stored locally in your browser. It is not shared with third parties without your explicit consent.</li>
          <li>ApexCoins earned via fitness activities are awarded in good faith and cannot be contested.</li>
        </ul>
        <div className="tc-highlight warn">
          <span className="tc-highlight-ico">⚕️</span>
          <span>If you experience chest pain, shortness of breath, dizziness, or any discomfort during exercise, stop immediately and seek medical help.</span>
        </div>
      </>
    ),
  },
  {
    id: 'rewards',
    icon: '🎁',
    num: '07',
    title: 'Rewards, Cashback & Scratch Cards',
    color: 'var(--purple)',
    bg: 'var(--purple-bg)',
    content: (
      <>
        <p className="tc-p">
          ApexFit rewards active users through cashback, ApexCoins, and Scratch &amp; Win cards. All rewards
          are subject to the following terms:
        </p>
        <ul className="tc-list">
          <li>Cashback is credited to your wallet within 24 hours of a qualifying transaction.</li>
          <li>Maximum cashback per transaction is capped at ₹500.</li>
          <li>Scratch &amp; Win cards are limited to 3 per session. Prize amounts are randomized and non-negotiable.</li>
          <li>Scratch card prizes are credited to the wallet instantly and count toward the balance cap.</li>
          <li>ApexCoins expire if your account is inactive for more than 180 days.</li>
          <li>Rewards cannot be transferred, sold, or exchanged for cash except through in-app redemption.</li>
          <li>ApexFit reserves the right to revoke rewards obtained through fraudulent activity.</li>
          <li>Promotional cashback or bonus coins offered during campaigns are subject to separate campaign T&amp;C.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'privacy',
    icon: '🔒',
    num: '08',
    title: 'Privacy & Data Security',
    color: 'var(--blue)',
    bg: 'var(--blue-bg)',
    content: (
      <>
        <p className="tc-p">
          ApexFit takes your privacy seriously. We are committed to protecting your personal data in
          accordance with applicable data protection laws.
        </p>
        <ul className="tc-list">
          <li>All data (account info, wallet, orders, fitness logs) is stored locally in your browser's <code>localStorage</code>. No data is transmitted to external servers in the current version.</li>
          <li>Your wallet PIN is hashed and stored per-account. It is not accessible to ApexFit staff.</li>
          <li>We do not sell, rent, or share your personal data with any third-party advertiser.</li>
          <li>By using the fitness tracker, you consent to storing your workout logs on your device.</li>
          <li>You may request deletion of all your data by deleting your account from Profile → Settings.</li>
          <li>ApexFit may use anonymised, aggregated usage statistics to improve the platform.</li>
        </ul>
        <div className="tc-highlight info">
          <span className="tc-highlight-ico">🛡️</span>
          <span>All payment simulations use 256-bit SSL encryption (TLS 1.3). Card numbers entered in modals are never stored.</span>
        </div>
      </>
    ),
  },
  {
    id: 'liability',
    icon: '⚖️',
    num: '09',
    title: 'Limitation of Liability',
    color: 'var(--red)',
    bg: 'var(--red-bg)',
    content: (
      <>
        <p className="tc-p">
          To the fullest extent permitted by applicable law, ApexFit and its founders, employees, partners,
          and affiliates shall not be liable for any:
        </p>
        <ul className="tc-list">
          <li>Loss of data, fitness progress, wallet balance, or rewards due to technical errors, device failures, or browser data clearing.</li>
          <li>Indirect, incidental, special, consequential, or punitive damages arising from use of the platform.</li>
          <li>Transactions processed under your account after a security breach caused by your own negligence (e.g., sharing your PIN).</li>
          <li>Decisions made based on fitness, nutrition, or financial information provided by the platform.</li>
          <li>Temporary unavailability of the platform due to maintenance or technical issues.</li>
        </ul>
        <p className="tc-p">
          ApexFit's total liability in any case shall not exceed the amount you have in your wallet at the time
          the issue arises. This limitation applies whether the claim is in contract, tort, or otherwise.
        </p>
        <div className="tc-highlight danger">
          <span className="tc-highlight-ico">⚖️</span>
          <span>These terms are governed by the laws of India. Any dispute shall be subject to the exclusive jurisdiction of courts in Hyderabad, Telangana.</span>
        </div>
      </>
    ),
  },
  {
    id: 'contact',
    icon: '📬',
    num: '10',
    title: 'Contact & Grievance Redressal',
    color: 'var(--teal)',
    bg: 'var(--teal-bg)',
    content: (
      <>
        <p className="tc-p">
          If you have questions about these terms, concerns about your wallet, or wish to file a grievance,
          please use the following channels:
        </p>
        <ul className="tc-list">
          <li><strong>General Support:</strong> Use the in-app Help &amp; FAQ section (/help)</li>
          <li><strong>Wallet Disputes:</strong> support@apexfit.in — response within 3 business days</li>
          <li><strong>Data Privacy:</strong> privacy@apexfit.in — response within 7 business days</li>
          <li><strong>Grievance Officer:</strong> grievance@apexfit.in — statutory 30-day resolution</li>
        </ul>
        <p className="tc-p">
          ApexFit commits to acknowledging all valid grievances within 48 hours and providing a resolution
          or escalation path within 30 working days, in compliance with the IT (Intermediary Guidelines
          and Digital Media Ethics Code) Rules, 2021.
        </p>
      </>
    ),
  },
];

export default function TermsPage() {
  const nav = useNavigate();
  const [openSections, setOpenSections] = useState(new Set(['wallet', 'tax']));

  const toggle = (id) => {
    setOpenSections(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const expandAll  = () => setOpenSections(new Set(SECTIONS.map(s => s.id)));
  const collapseAll = () => setOpenSections(new Set());

  return (
    <div className="page tc-page fade-up">

      {/* ── Hero ── */}
      <div className="tc-hero">
        <div className="tc-hero-tag">📜 Legal Document</div>
        <h1 className="tc-hero-title">Terms &amp; Conditions</h1>
        <p className="tc-hero-sub">
          Please read these terms carefully before using ApexFit. They govern your use of the platform,
          wallet, fitness tools, and shop. By creating an account or using the wallet, you agree to all
          sections below.
        </p>
        <div className="tc-hero-meta">
          <span className="tc-meta-chip">📅 Effective: May 2025</span>
          <span className="tc-meta-chip">🌏 Jurisdiction: India</span>
          <span className="tc-meta-chip">📋 10 Sections</span>
          <span className="tc-meta-chip">🔄 Version 2.0</span>
        </div>
      </div>

      {/* ── Quick nav ── */}
      <div className="tc-nav">
        <span className="tc-nav-label">Jump to:</span>
        {SECTIONS.map(s => (
          <button
            key={s.id}
            className="tc-nav-btn"
            onClick={() => {
              setOpenSections(prev => new Set([...prev, s.id]));
              setTimeout(() => document.getElementById(`tc-${s.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
            }}
          >
            {s.icon} {s.title.split('&')[0].trim()}
          </button>
        ))}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <button className="tc-nav-btn" onClick={expandAll}>Expand All</button>
          <button className="tc-nav-btn" onClick={collapseAll}>Collapse All</button>
        </div>
      </div>

      {/* ── Sections ── */}
      {SECTIONS.map(s => {
        const isOpen = openSections.has(s.id);
        return (
          <div key={s.id} id={`tc-${s.id}`} className="tc-section">
            <div className="tc-section-head" onClick={() => toggle(s.id)}>
              <div className="tc-section-icon" style={{ background: s.bg, color: s.color }}>
                {s.icon}
              </div>
              <div className="tc-section-meta">
                <div className="tc-section-num">Section {s.num}</div>
                <div className="tc-section-title">{s.title}</div>
              </div>
              <span className={`tc-section-chevron${isOpen ? ' open' : ''}`}>▼</span>
            </div>
            {isOpen && (
              <div className="tc-section-body">
                {s.content}
              </div>
            )}
          </div>
        );
      })}

      {/* ── Footer ── */}
      <div className="tc-footer">
        <div className="tc-footer-title">Questions or concerns?</div>
        <p className="tc-footer-sub">
          Our support team is here to help. Navigate to the Help section in-app,<br />
          or reach us directly via email.
        </p>
        <div className="tc-footer-contact">
          <button className="tc-contact-pill" onClick={() => nav('/help')}>
            💬 Help &amp; FAQ
          </button>
          <a className="tc-contact-pill" href="mailto:support@apexfit.in">
            📧 support@apexfit.in
          </a>
          <button className="tc-contact-pill" onClick={() => nav('/wallet')}>
            💳 Go to Wallet
          </button>
        </div>
      </div>

    </div>
  );
}
