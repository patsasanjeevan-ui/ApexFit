import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLS } from '../hooks/useLS.js';
import { PRODUCTS, CATS, CAT_ICONS, FALLBACK } from './products.js';
import './ShopPage.css';

const SORTS = [
  { val: 'recommended', lbl: 'Recommended' },
  { val: 'price_asc', lbl: 'Price: Low → High' },
  { val: 'price_desc', lbl: 'Price: High → Low' },
  { val: 'rating', lbl: 'Top Rated' },
  { val: 'reviews', lbl: 'Most Reviewed' },
];

const OFFERS = [
  { icon:'⏳', title:'Limited Time Offer', subtitle:'Up to 40% off select gear for the next 24 hours', badge:'Hot' },
  { icon:'🎁', title:'Daily Deal', subtitle:'Extra ₹100 off on orders ₹1500+ today only', badge:'Save' },
  { icon:'⭐', title:'More to Explore', subtitle:'Discover new arrivals in recovery, apparel, and supplements', badge:'New' },
];

function Stars({ r }) {
  return (
    <div className="sp-stars">
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} className={`sp-star${i <= Math.floor(r) ? ' full' : i === Math.ceil(r) && r % 1 >= 0.5 ? ' half' : ''}`}>★</span>
      ))}
      <span className="sp-star-val">{r}</span>
    </div>
  );
}

export default function ShopPage() {
  const nav = useNavigate();
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('recommended');
  const [maxPrice, setMaxPrice] = useState(() => Math.max(...PRODUCTS.map(p => p.price)));
  const [viewMode, setViewMode] = useState('grid');
  const [cart, setCart] = useLS('fw_cart', []);
  const [wish, setWish] = useLS('fw_wishlist', []);
  const [toast, setToast] = useState('');
  const isDemo = localStorage.getItem('ax_demo') === 'yes';

  const absMax = Math.max(...PRODUCTS.map(p => p.price));
  const cartCount = cart.reduce((a, i) => a + (i.qty || 1), 0);

  const showT = msg => { setToast(msg); setTimeout(() => setToast(''), 2600); };

  const catCounts = useMemo(() => {
    const m = {};
    PRODUCTS.forEach(p => { m[p.cat] = (m[p.cat] || 0) + 1; });
    return m;
  }, []);

  const filtered = useMemo(() => {
    let list = PRODUCTS.filter(p =>
      (cat === 'All' || p.cat === cat) &&
      p.name.toLowerCase().includes(q.toLowerCase()) &&
      p.price <= maxPrice
    );
    if (sort === 'price_asc') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price_desc') list = [...list].sort((a, b) => b.price - a.price);
    if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
    if (sort === 'reviews') list = [...list].sort((a, b) => b.reviews - a.reviews);
    return list;
  }, [cat, q, sort, maxPrice]);

  const addToCart = (e, p) => {
    e.stopPropagation();
    if (isDemo) { showT('⚠️ Demo mode — create an account to shop'); return; }
    setCart(c => {
      const ex = c.find(i => i.id === p.id);
      if (ex && (ex.qty || 1) >= 10) {
        setTimeout(() => showT('⚠️ Maximum 10 units allowed per product'), 0);
        return c;
      }
      setTimeout(() => showT('✅ Added to cart!'), 0);
      return ex ? c.map(i => i.id === p.id ? { ...i, qty: (i.qty || 1) + 1 } : i) : [...c, { ...p, qty: 1 }];
    });
  };

  const toggleWish = (e, p) => {
    e.stopPropagation();
    const has = wish.find(i => i.id === p.id);
    setWish(w => has ? w.filter(i => i.id !== p.id) : [...w, p]);
    showT(has ? 'Removed from wishlist' : '❤️ Saved to wishlist!');
  };

  const hasFilters = cat !== 'All' || q || maxPrice < absMax;
  const clearFilters = () => { setCat('All'); setQ(''); setMaxPrice(absMax); };

  return (
    <div className="page sp-page fade-up">
      <div className={`toast${toast ? ' show' : ''}`}>{toast}</div>

      {/* ── Toolbar ── */}
      <div className="sp-toolbar">
        <div>
          <div className="ph-title" style={{ marginBottom: 4 }}>Gear Store</div>
          <div className="ph-sub">{PRODUCTS.length} products · Free delivery above ₹999</div>
        </div>
        <div className="sp-toolbar-right">
          <button className="sp-header-btn" onClick={() => nav('/wishlist')}>
            ❤️ Wishlist
            {wish.length > 0 && <span className="sp-hbtn-badge">{wish.length}</span>}
          </button>
          <button className="sp-header-btn" onClick={() => nav('/cart')}>
            🛒 Cart
            {cartCount > 0 && <span className="sp-hbtn-badge">{cartCount}</span>}
          </button>
        </div>
      </div>

      {/* ── Flash Banner ── */}
      <div className="sp-flash-banner">
        <div className="sp-flash-inner">
          <span className="sp-flash-chip">⚡ Flash Sale</span>
          <span className="sp-flash-text">Up to <strong>40% off</strong> Equipment &amp; Supplements · Free delivery on orders ₹999+</span>
        </div>
        <div className="sp-flash-code">Code: <span>APEX40</span></div>
      </div>

      <div className="sp-offers-row">
        {OFFERS.map((offer) => (
          <div key={offer.title} className="sp-offer-card">
            <div className="sp-offer-top">
              <span className="sp-offer-icon">{offer.icon}</span>
              <span className="sp-offer-badge">{offer.badge}</span>
            </div>
            <div className="sp-offer-title">{offer.title}</div>
            <div className="sp-offer-sub">{offer.subtitle}</div>
          </div>
        ))}
      </div>

      {/* ── Categories ── */}
      <div className="sp-cats">
        <button className={`sp-cat${cat === 'All' ? ' active' : ''}`} onClick={() => setCat('All')}>
          <span>🏪</span> All <span className="sp-cat-n">{PRODUCTS.length}</span>
        </button>
        {CATS.filter(c => c !== 'All').map(c => (
          <button key={c} className={`sp-cat${cat === c ? ' active' : ''}`} onClick={() => setCat(cat === c ? 'All' : c)}>
            <span>{CAT_ICONS[c]}</span> {c} <span className="sp-cat-n">{catCounts[c] || 0}</span>
          </button>
        ))}
      </div>

      {/* ── Controls ── */}
      <div className="sp-controls">
        {/* Search */}
        <div className="search" style={{ flex: 1, minWidth: 200 }}>
          <span className="search-icon">🔍</span>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search products…" />
          {q && <button onClick={() => setQ('')} style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', padding: '4px 8px', borderRadius: '50%', fontSize: '0.85rem' }}>✕</button>}
        </div>

        {/* Sort */}
        <div className="input-group" style={{ width: 'auto' }}>
          <select value={sort} onChange={e => setSort(e.target.value)} className="sp-sort-sel">
            {SORTS.map(s => <option key={s.val} value={s.val}>{s.lbl}</option>)}
          </select>
        </div>

        {/* Price range */}
        <div className="sp-price-range">
          <span className="sp-price-lbl">Max: <strong>₹{maxPrice.toLocaleString('en-IN')}</strong></span>
          <input type="range" min={500} max={absMax} step={200} value={maxPrice} onChange={e => setMaxPrice(Number(e.target.value))} className="sp-range" />
        </div>

        {/* View toggle */}
        <div className="sp-view-toggle">
          <button className={`sp-vt${viewMode === 'grid' ? ' active' : ''}`} onClick={() => setViewMode('grid')} title="Grid">⊞</button>
          <button className={`sp-vt${viewMode === 'list' ? ' active' : ''}`} onClick={() => setViewMode('list')} title="List">☰</button>
        </div>
      </div>

      {/* ── Results meta ── */}
      <div className="sp-meta">
        <span className="sp-meta-count"><strong>{filtered.length}</strong> product{filtered.length !== 1 ? 's' : ''} {cat !== 'All' ? `in ${cat}` : ''}</span>
        {hasFilters && <button className="sp-clear-filters" onClick={clearFilters}>✕ Clear Filters</button>}
      </div>

      {/* ── Grid ── */}
      {filtered.length === 0 ? (
        <div className="empty">
          <div className="ico">🔍</div>
          <h3>No products found</h3>
          <p>Try adjusting your search, category, or price filter</p>
          <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={clearFilters}>Reset Filters</button>
        </div>
      ) : (
        <div className={`sp-grid${viewMode === 'list' ? ' sp-list' : ''}`}>
          {filtered.map(p => {
            const inCart = !!cart.find(i => i.id === p.id);
            const inWish = !!wish.find(i => i.id === p.id);
            const disc = Math.round((1 - p.price / p.orig) * 100);
            return (
              <article key={p.id} className="sp-card" onClick={() => nav(`/shop/product/${p.id}`)}>
                {/* Image */}
                <div className="sp-card-img-wrap">
                  <img
                    src={p.img} alt={p.name}
                    className="sp-card-img"
                    loading="lazy"
                    onError={e => { e.target.src = FALLBACK; }}
                  />
                  {p.badge && <span className="sp-card-badge">{p.badge}</span>}
                  {disc > 0 && <span className="sp-card-disc">−{disc}%</span>}
                  <button
                    className={`sp-card-heart${inWish ? ' on' : ''}`}
                    onClick={e => toggleWish(e, p)}
                    aria-label={inWish ? 'Remove from wishlist' : 'Add to wishlist'}
                  >
                    {inWish ? '❤️' : '🤍'}
                  </button>
                  <div className="sp-card-overlay">
                    <span className="sp-card-overlay-btn">View Details →</span>
                  </div>
                </div>

                {/* Body */}
                <div className="sp-card-body">
                  <div className="sp-card-cat">{CAT_ICONS[p.cat]} {p.cat}</div>
                  <h3 className="sp-card-name">{p.name}</h3>
                  <Stars r={p.rating} />
                  <div className="sp-card-reviews">{p.reviews?.toLocaleString()} reviews</div>
                  <div className="sp-card-pricing">
                    <span className="sp-card-price">₹{p.price.toLocaleString('en-IN')}</span>
                    {disc > 0 && <span className="sp-card-mrp">₹{p.orig.toLocaleString('en-IN')}</span>}
                  </div>
                  <div className="sp-card-actions">
                    <button className={`sp-add-btn${inCart ? ' added' : ''}`} onClick={e => addToCart(e, p)}>
                      {inCart ? '✓ Added' : '+ Add to Cart'}
                    </button>
                    <button className="sp-detail-btn" onClick={e => { e.stopPropagation(); nav(`/shop/product/${p.id}`); }}>
                      Details
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
