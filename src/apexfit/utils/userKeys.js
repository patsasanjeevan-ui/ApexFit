/**
 * userKeys.js
 * ──────────────────────────────────────────────────────────────
 * Every piece of user data is stored under a key that includes
 * the user's email address, so multiple accounts on the same
 * browser never share wallet balances, history, cart, etc.
 *
 * Key format:  <base>:<email>
 * e.g.  fw_wallet:rahul@gmail.com
 *
 * Global (non-user) keys:  ax_auth, ax_demo, ax_user, ax_email,
 *                           ax_accounts, fw_theme
 */

/** Return the email of the currently logged-in user (never demo). */
export function getCurrentEmail() {
  return localStorage.getItem('ax_email') || '';
}

export function getCurrentName() {
  return localStorage.getItem('ax_user') || '';
}

/** Return a per-user localStorage key.  Falls back to the base key only
 *  when there is genuinely no email (shouldn't happen after login). */
export function userKey(base) {
  const email = getCurrentEmail();
  if (!email) return base;               // safety fallback
  return `${base}:${email}`;
}

/** Read a per-user value from localStorage, parsed as JSON.
 *  Returns `defaultValue` if absent or parse fails. */
export function readUserData(base, defaultValue) {
  try {
    const raw = localStorage.getItem(userKey(base));
    return raw !== null ? JSON.parse(raw) : defaultValue;
  } catch {
    return defaultValue;
  }
}

/** Write a per-user value to localStorage as JSON. */
export function writeUserData(base, value) {
  try {
    localStorage.setItem(userKey(base), JSON.stringify(value));
  } catch (err) {
    console.warn('[userKeys] write error:', err);
  }
}

/** Read another user's wallet balance by their email (for send-money). */
export function readOtherWallet(email) {
  try {
    const raw = localStorage.getItem(`fw_wallet:${email}`);
    return raw ? JSON.parse(raw) : { balance: 0, coins: 0 };
  } catch {
    return { balance: 0, coins: 0 };
  }
}

/** Credit money into another user's wallet (peer-to-peer transfer). */
export function creditOtherWallet(email, amount, fromName) {
  try {
    const key   = `fw_wallet:${email}`;
    const w     = JSON.parse(localStorage.getItem(key) || '{"balance":0,"coins":0}');
    w.balance   = (Number(w.balance) || 0) + amount;
    localStorage.setItem(key, JSON.stringify(w));

    // Also add an incoming transaction record for that user
    const txKey = `fw_txns:${email}`;
    const txns  = JSON.parse(localStorage.getItem(txKey) || '[]');
    txns.unshift({
      id:     Date.now(),
      desc:   fromName ? `Money received from ${fromName}` : `Money received`,
      amount: amount,
      type:   'credit',
      date:   new Date().toISOString(),
    });
    localStorage.setItem(txKey, JSON.stringify(txns));
  } catch (err) {
    console.warn('[userKeys] creditOtherWallet error:', err);
  }
}

/** Look up a registered account by name (case-insensitive). */
export function findAccountByName(name) {
  try {
    const accounts = JSON.parse(localStorage.getItem('ax_accounts') || '[]');
    return accounts.find(
      a => a.name.trim().toLowerCase() === name.trim().toLowerCase()
    ) || null;
  } catch {
    return null;
  }
}

/** Look up a registered account by email (exact match). */
export function findAccountByEmail(email) {
  try {
    const accounts = JSON.parse(localStorage.getItem('ax_accounts') || '[]');
    return accounts.find(a => a.email === email) || null;
  } catch {
    return null;
  }
}

/** Look up a registered account by phone number (exact 10-digit match). */
export function findAccountByPhone(phone) {
  try {
    const digits   = phone.replace(/\D/g, '');
    const accounts = JSON.parse(localStorage.getItem('ax_accounts') || '[]');
    return accounts.find(a => (a.phone || '').replace(/\D/g,'') === digits) || null;
  } catch {
    return null;
  }
}
