import { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useLS } from '../hooks/useLS.js';
import { useTheme } from '../context/useTheme.js';
import './Sidebar.css';

const NAV_MAIN = [
  { path: '/dashboard', icon: '◈', label: 'Dashboard' },
  { path: '/fitness', icon: '⚡', label: 'Training' },
  { path: '/history', icon: '📅', label: 'History' },
  { path: '/nutrition', icon: '🥗', label: 'Nutrition' },
];
const NAV_SHOP = [
  { path: '/shop', icon: '🛍️', label: 'Store' },
  { path: '/cart', icon: '🛒', label: 'Cart', badge: 'cart' },
  { path: '/wishlist', icon: '❤️', label: 'Wishlist', badge: 'wish' },
  { path: '/orders', icon: '📦', label: 'Orders' },
];
const NAV_FEATURES = [
  { path: '/analytics', icon: '📈', label: 'Analytics' },
  { path: '/achievements', icon: '🏆', label: 'Achievements' },
  { path: '/plans', icon: '📅', label: 'Plans' },
  { path: '/progress', icon: '📸', label: 'Progress' },
  { path: '/community', icon: '👥', label: 'Community' },
];
const NAV_ACCOUNT = [
  { path: '/wallet', icon: '💳', label: 'Wallet' },
  { path: '/profile', icon: '👤', label: 'Profile' },
  { path: '/help', icon: '🛟', label: 'Help & Support' },
  { path: '/terms', icon: '📜', label: 'Terms & Conditions' },
];

// Bottom nav quick items (shown always)
const MOBILE_NAV = [
  { path: '/dashboard', icon: '◈', label: 'Home' },
  { path: '/fitness', icon: '⚡', label: 'Train' },
  { path: '/analytics', icon: '📈', label: 'Analytics' },
  { path: '/shop', icon: '🛍️', label: 'Shop', badge: 'cart' },
  { path: '/profile', icon: '👤', label: 'Me' },
];

export default function Sidebar() {
  const nav = useNavigate();
  const location = useLocation();
  const { theme, toggle } = useTheme();
  const navRef = useRef(null);
  const drawerRef = useRef(null);

  // Persist desktop sidebar collapse state
  const [collapsed, setCollapsed] = useState(() => {
    const stored = localStorage.getItem('sb_collapsed');
    if (stored !== null) return stored === 'true';
    return window.innerWidth <= 768;
  });

  // Mobile drawer (slide-up full menu)
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [cart] = useLS('fw_cart', []);
  const [wish] = useLS('fw_wishlist', []);

  const user = localStorage.getItem('ax_user') || 'Athlete';
  const isDemo = localStorage.getItem('ax_demo') === 'yes';

  const cartCount = cart.reduce((a, i) => a + (i.qty || 1), 0);
  const wishCount = wish.length;

  useEffect(() => {
    localStorage.setItem('sb_collapsed', collapsed);
  }, [collapsed]);

  // Close drawer on route change
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setDrawerOpen(false);
      if (window.innerWidth <= 768) setCollapsed(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [location.pathname]);

  // Close drawer on outside click
  useEffect(() => {
    if (!drawerOpen) return;
    const handler = (e) => {
      if (drawerRef.current && !drawerRef.current.contains(e.target)) {
        setDrawerOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    document.addEventListener('touchstart', handler);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('touchstart', handler);
    };
  }, [drawerOpen]);

  const getBadge = key => key === 'cart' ? cartCount : key === 'wish' ? wishCount : 0;

  const handleLogoClick = () => {
    nav('/dashboard');
    requestAnimationFrame(() => {
      if (navRef.current) navRef.current.scrollTop = 0;
    });
  };

  /* ── Desktop nav item ── */
  const NavItem = ({ path, icon, label, badge: bKey }) => {
    const count = bKey ? getBadge(bKey) : 0;
    return (
      <NavLink
        to={path}
        className={({ isActive }) => `sb-item${isActive ? ' active' : ''}`}
        title={label}
        onFocus={e => e.preventDefault()}
      >
        <div className="sb-item-icon">{icon}</div>
        <span className="sb-item-label">{label}</span>
        {count > 0 && <span className="sb-item-badge">{count}</span>}
      </NavLink>
    );
  };

  /* ── Drawer nav item (inside slide-up menu) ── */
  const DrawerItem = ({ path, icon, label, badge: bKey }) => {
    const count = bKey ? getBadge(bKey) : 0;
    const isActive = location.pathname === path ||
      (path === '/shop' && location.pathname.startsWith('/shop'));
    return (
      <NavLink
        to={path}
        className={`sb-drawer-item${isActive ? ' active' : ''}`}
        onClick={() => setDrawerOpen(false)}
      >
        <span className="sb-drawer-icon">{icon}</span>
        <span className="sb-drawer-label">{label}</span>
        {count > 0 && <span className="sb-drawer-badge">{count}</span>}
      </NavLink>
    );
  };

  return (
    <>
      {/* ════════ DESKTOP SIDEBAR ════════ */}
      <aside className={`sb${collapsed ? ' collapsed' : ''}`}>

        <div className="sb-logo" onClick={handleLogoClick}>
          <div className="sb-logo-pill">
            <img
              src="/training_section_images/apexfitlogo.png"
              alt="ApexFit Logo"
              className="sb-logo-img"
            />
          </div>
          <span className="sb-logo-text">APEXFIT</span>
          {!collapsed && (
            <button
              type="button"
              className="sb-collapse-btn"
              onClick={e => { e.stopPropagation(); setCollapsed(true); }}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
            >
              ‹
            </button>
          )}
        </div>

        <nav className="sb-nav" ref={navRef}>
          <div className="sb-section-label">Main</div>
          {NAV_MAIN.map(i => <NavItem key={i.path} {...i} />)}

          <div className="sb-section-label">Shop</div>
          {NAV_SHOP.map(i => <NavItem key={i.path} {...i} />)}

          <div className="sb-section-label">Features</div>
          {NAV_FEATURES.map(i => <NavItem key={i.path} {...i} />)}

          <div className="sb-section-label">Account</div>
          {NAV_ACCOUNT.map(i => <NavItem key={i.path} {...i} />)}
        </nav>

        <div className="sb-bottom">
          <button type="button" className="sb-theme-toggle" onClick={toggle} title={theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}>
            <span className="sb-theme-ico">{theme === 'dark' ? '☀️' : '🌙'}</span>
            <span className="sb-theme-label">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
          </button>

          {localStorage.getItem('ax_email') === 'psanjeevan59@gmail.com' && (
            <a href="/admin" className="sb-admin-link">
              <span style={{ flexShrink: 0 }}>🔐</span>
              <span className="sb-admin-link-txt">Admin Panel</span>
            </a>
          )}

          <NavLink to="/profile" className="sb-user-row">
            <div className="sb-user-avatar">{user.charAt(0).toUpperCase()}</div>
            <div className="sb-user-info">
              <div className="sb-user-name">{user}</div>
              <div className="sb-user-role">{isDemo ? '⚠️ Demo Mode' : '🏆 Apex Athlete'}</div>
            </div>
          </NavLink>
        </div>
      </aside>

      {/* Expand button (outside aside, desktop only) */}
      {collapsed && (
        <button
          type="button"
          className="sb-expand-btn"
          onClick={() => setCollapsed(false)}
          title="Expand sidebar"
          aria-label="Expand sidebar"
        >
          ›
        </button>
      )}

      {/* ════════ MOBILE BOTTOM NAV ════════ */}
      <nav className="sb-mobile-nav" aria-label="Mobile navigation">
        <div className="sb-mn-items">
          {MOBILE_NAV.map(item => {
            const isActive = location.pathname === item.path ||
              (item.path === '/shop' && location.pathname.startsWith('/shop'));
            const count = item.badge ? getBadge(item.badge) : 0;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={`sb-mn-item${isActive ? ' active' : ''}`}
                aria-label={item.label}
              >
                <span className="sb-mn-icon-wrap">
                  <span className="sb-mn-icon">{item.icon}</span>
                  {count > 0 && <span className="sb-mn-badge">{count}</span>}
                </span>
                <span className="sb-mn-label">{item.label}</span>
              </NavLink>
            );
          })}

          {/* Menu button — opens slide-up drawer */}
          <button
            type="button"
            className={`sb-mn-item sb-mn-menu-btn${drawerOpen ? ' active' : ''}`}
            onClick={() => setDrawerOpen(v => !v)}
            aria-label="More navigation"
            aria-expanded={drawerOpen}
          >
            <span className="sb-mn-icon-wrap">
              <span className="sb-mn-icon">{drawerOpen ? '✕' : '☰'}</span>
            </span>
            <span className="sb-mn-label">Menu</span>
          </button>
        </div>
      </nav>

      {/* ════════ MOBILE SLIDE-UP DRAWER ════════ */}
      {drawerOpen && (
        <>
          {/* Backdrop */}
          <div className="sb-drawer-backdrop" onClick={() => setDrawerOpen(false)} />
          {/* Drawer panel */}
          <div className="sb-drawer" ref={drawerRef} role="dialog" aria-label="Full navigation menu">
            {/* Drawer header */}
            <div className="sb-drawer-header">
              <div className="sb-drawer-user">
                <div className="sb-drawer-avatar">{user.charAt(0).toUpperCase()}</div>
                <div>
                  <div className="sb-drawer-name">{user}</div>
                  <div className="sb-drawer-role">{isDemo ? '⚠️ Demo Mode' : '🏆 Apex Athlete'}</div>
                </div>
              </div>
              <button
                type="button"
                className="sb-drawer-close"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
              >
                ✕
              </button>
            </div>

            {/* Drawer content */}
            <div className="sb-drawer-body">
              <div className="sb-drawer-section-label">Main</div>
              {NAV_MAIN.map(i => <DrawerItem key={i.path} {...i} />)}

              <div className="sb-drawer-section-label">Shop</div>
              {NAV_SHOP.map(i => <DrawerItem key={i.path} {...i} />)}

              <div className="sb-drawer-section-label">Features</div>
              {NAV_FEATURES.map(i => <DrawerItem key={i.path} {...i} />)}

              <div className="sb-drawer-section-label">Account</div>
              {NAV_ACCOUNT.map(i => <DrawerItem key={i.path} {...i} />)}
            </div>

            {/* Drawer footer */}
            <div className="sb-drawer-footer">
              <button type="button" className="sb-drawer-theme-btn" onClick={toggle}>
                <span>{theme === 'dark' ? '☀️' : '🌙'}</span>
                <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
