import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLS } from '../hooks/useLS.js';
import { PRODUCTS, CAT_ICONS, FALLBACK } from '../ShopPage/products.js';
import './ProductDetail.css';

/* ── Stars ── */
function Stars({ r, size = 'sm' }) {
  const full = Math.floor(r);
  const half = r % 1 >= 0.5;
  return (
    <span className={`pd-stars ${size}`}>
      {[1, 2, 3, 4, 5].map(i => (
        <span
          key={i}
          className={`pdstar ${i <= full ? 'full' : i === full + 1 && half ? 'half' : 'empty'}`}
        >★</span>
      ))}
      <span className="pd-stars-num">{r}</span>
    </span>
  );
}

/* ── Rating bar chart ── */
function RatingBars({ reviews }) {
  const dist = { 5: 0.52, 4: 0.28, 3: 0.12, 2: 0.05, 1: 0.03 };
  return (
    <div className="pd-rating-bars">
      {[5, 4, 3, 2, 1].map(n => (
        <div className="pd-rb-row" key={n}>
          <span className="pd-rb-lbl">{n} ★</span>
          <div className="pd-rb-track">
            <div className="pd-rb-fill" style={{ width: `${dist[n] * 100}%` }} />
          </div>
          <span className="pd-rb-cnt">{Math.round(dist[n] * reviews)}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Fake reviews ── */
const R_NAMES = ['Arjun S.', 'Priya M.', 'Rahul K.', 'Sneha T.', 'Vikram R.', 'Ananya B.', 'Deepak N.', 'Kavya P.'];
const R_TEXTS = [
  'Absolutely worth every rupee. Quality is excellent and delivery was superfast!',
  'Been using it for 3 months, zero complaints. Highly recommended.',
  'Great build quality, does exactly what it promises. Very happy.',
  'Packaging was secure, arrived in perfect condition. 5 stars!',
  'Excellent quality for this price. Skeptical at first but now fully impressed.',
  'Durable, well-made, ships quickly. Will definitely order again.',
  'Perfect addition to my home gym. I use it every single day now.',
  'Solid construction, no wobbling, exactly as described. Love it!',
];
function genReviews(p) {
  return Array.from({ length: Math.min(6, p.reviews) }, (_, i) => ({
    name: R_NAMES[i % R_NAMES.length],
    rating: i === 3 ? 4 : 5,
    date: `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'][i % 6]} 2025`,
    text: R_TEXTS[i % R_TEXTS.length],
    verified: i !== 2,
  }));
}

export default function ProductDetail() {
  const { id } = useParams();
  const nav = useNavigate();

  const product = PRODUCTS.find(p => p.id === id);
  const [cart, setCart] = useLS('fw_cart', []);
  const [wish, setWish] = useLS('fw_wishlist', []);
  const [toast, setToast] = useState('');
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState('description');
  const [imgErr, setImgErr] = useState(false);

  const isDemo = localStorage.getItem('ax_demo') === 'yes';
  const inCart = !!cart.find(i => i.id === id);
  const inWish = !!wish.find(i => i.id === id);
  const disc = product ? Math.round((1 - product.price / product.orig) * 100) : 0;
  const cartCount = cart.reduce((a, i) => a + (i.qty || 1), 0);

  const related = product
    ? PRODUCTS.filter(p => p.cat === product.cat && p.id !== product.id).slice(0, 4)
    : [];

  const showT = msg => { setToast(msg); setTimeout(() => setToast(''), 2600); };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const timer = window.setTimeout(() => {
      setQty(1);
      setTab('description');
      setImgErr(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [id]);

  if (!product) {
    return (
      <div className="page fade-up">
        <div className="empty">
          <div className="ico">🔍</div>
          <h3>Product not found</h3>
          <p>This product doesn't exist or was removed.</p>
          <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={() => nav('/shop')}>
            ← Back to Store
          </button>
        </div>
      </div>
    );
  }

  const reviews = genReviews(product);

  const MAX_QTY = 10;
  const cartItem = cart.find(i => i.id === product.id);
  const cartQty  = cartItem ? (cartItem.qty || 1) : 0;
  const remaining = MAX_QTY - cartQty;

  const addToCart = () => {
    if (isDemo) { showT('⚠️ Demo mode — create an account to purchase'); return; }
    if (remaining <= 0) { showT('⚠️ Maximum 10 units allowed per product'); return; }
    const addQty = Math.min(qty, remaining);
    setCart(c => {
      const ex = c.find(i => i.id === product.id);
      if (ex) return c.map(i => i.id === product.id ? { ...i, qty: (i.qty || 1) + addQty } : i);
      return [...c, { ...product, qty: addQty }];
    });
    if (addQty < qty) {
      showT(`⚠️ Only ${addQty} unit${addQty > 1 ? 's' : ''} added — limit reached!`);
    } else {
      showT(`🛒 ${product.name} added to cart!`);
    }
  };

  const buyNow = () => {
    if (isDemo) { showT('⚠️ Demo mode — create an account to purchase'); return; }
    if (remaining <= 0) { showT('⚠️ Maximum 10 units allowed per product'); return; }
    const addQty = Math.min(qty, remaining);
    setCart(c => {
      const ex = c.find(i => i.id === product.id);
      if (ex) return c.map(i => i.id === product.id ? { ...i, qty: (i.qty || 1) + addQty } : i);
      return [...c, { ...product, qty: addQty }];
    });
    nav('/cart');
  };

  const toggleWish = () => {
    setWish(w => inWish ? w.filter(i => i.id !== product.id) : [...w, product]);
    showT(inWish ? '💔 Removed from wishlist' : '❤️ Saved to wishlist!');
  };

  return (
    <div className="page pd-page fade-up">

      {/* ── Breadcrumb ── */}
      <nav className="pd-breadcrumb" aria-label="breadcrumb">
        <button className="pd-bc-btn" onClick={() => nav('/shop')}>Store</button>
        <span className="pd-bc-sep">›</span>
        <button className="pd-bc-btn" onClick={() => nav('/shop')}>{product.cat}</button>
        <span className="pd-bc-sep">›</span>
        <span className="pd-bc-current" title={product.name}>{product.name}</span>
      </nav>

      {/* ── Top bar: back + cart ── */}
      <div className="pd-topbar">
        <button className="pd-back" onClick={() => nav('/shop')}>
          <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M17 10a.75.75 0 01-.75.75H5.612l4.158 3.96a.75.75 0 11-1.04 1.08l-5.5-5.25a.75.75 0 010-1.08l5.5-5.25a.75.75 0 111.04 1.08L5.612 9.25H16.25A.75.75 0 0117 10z" clipRule="evenodd" />
          </svg>
          <span>Back to Store</span>
        </button>
        <button className="pd-cart-nav" onClick={() => nav('/cart')}>
          🛒 Cart {cartCount > 0 && <span className="pd-cart-badge">{cartCount}</span>}
        </button>
      </div>

      {/* ── Main 2-column ── */}
      <div className="pd-main">

        {/* Left col: image + trust */}
        <div className="pd-left">
          <div className="pd-img-box">
            <img
              src={imgErr ? FALLBACK : product.img}
              alt={product.name}
              className="pd-main-img"
              onError={() => setImgErr(true)}
            />
            {product.badge && <span className="pd-img-badge">{product.badge}</span>}
            {disc > 0 && <span className="pd-img-disc">−{disc}%</span>}
          </div>

          <div className="pd-trust-grid">
            {[
              ['🚚', 'Free delivery', '₹999+'],
              ['🔄', '30-day returns', 'No questions'],
              ['🛡️', '1-Year warranty', 'Manufacturer'],
              ['🔒', 'Secure checkout', '256-bit SSL'],
            ].map(([ico, t, s]) => (
              <div className="pd-trust-item" key={t}>
                <span className="pd-trust-ico">{ico}</span>
                <div>
                  <div className="pd-trust-title">{t}</div>
                  <div className="pd-trust-sub">{s}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right col: all product info */}
        <div className="pd-right">

          {/* Category + SKU */}
          <div className="pd-meta">
            <span className="pd-cat-chip">{CAT_ICONS[product.cat]} {product.cat}</span>
            <span className="pd-sku">SKU: {product.sku}</span>
          </div>

          <h1 className="pd-title">{product.name}</h1>

          {/* Rating row */}
          <div className="pd-rating-row">
            <Stars r={product.rating} size="lg" />
            <span className="pd-rev-total">{product.reviews.toLocaleString()} reviews</span>
            <span className={`pd-stock ${product.inStock ? 'in' : 'out'}`}>
              {product.inStock ? '● In Stock' : '○ Out of Stock'}
            </span>
          </div>

          {/* Price block */}
          <div className="pd-price-block">
            <div className="pd-price-line">
              <span className="pd-price">₹{product.price.toLocaleString('en-IN')}</span>
              <span className="pd-mrp">₹{product.orig.toLocaleString('en-IN')}</span>
              {disc > 0 && <span className="pd-save-chip">Save {disc}%</span>}
            </div>
            <p className="pd-tax-note">Inclusive of all taxes · Prices shown in INR</p>
          </div>

          {/* Description */}
          <p className="pd-desc">{product.desc}</p>

          {/* Perks */}
          <div className="pd-perks">
            <div className="pd-perk">
              <span>🪙</span>
              <div>
                <b>Earn {Math.floor(product.price / 50)} ApexCoins</b>
                <span>Redeemable on your next order</span>
              </div>
            </div>
            <div className="pd-perk">
              <span>⚡</span>
              <div>
                <b>Express Delivery</b>
                <span>Order before 5 PM for next-day</span>
              </div>
            </div>
            <div className="pd-perk">
              <span>🎁</span>
              <div>
                <b>Free Gift Wrapping</b>
                <span>Available at checkout</span>
              </div>
            </div>
            <div className="pd-perk">
              <span>📦</span>
              <div>
                <b>Easy 30-Day Returns</b>
                <span>No questions asked policy</span>
              </div>
            </div>
          </div>

          {/* Quantity + CTA */}
          <div className="pd-cta">
            <div className="pd-qty-row">
              <label className="pd-qty-label">Qty:</label>
              <div className="pd-qty">
                <button className="pd-qty-btn" onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                <span className="pd-qty-num">{qty}</span>
                <button
                  className="pd-qty-btn"
                  onClick={() => setQty(q => Math.min(MAX_QTY, q + 1))}
                  disabled={qty >= MAX_QTY}
                  title={qty >= MAX_QTY ? 'Maximum 10 units' : ''}
                >+</button>
              </div>
              <span className="pd-qty-total">
                Total: <strong>₹{(product.price * qty).toLocaleString('en-IN')}</strong>
              </span>
              {cartQty > 0 && (
                <span className="pd-qty-in-cart">
                  {cartQty} in cart &middot; {remaining} left
                </span>
              )}
            </div>

            <div className="pd-btn-row">
              <button
                className={`pd-add-btn ${inCart ? 'added' : ''}`}
                onClick={addToCart}
                disabled={!product.inStock}
              >
                {inCart ? '✓ Added to Cart' : '🛒 Add to Cart'}
              </button>
              <button
                className="pd-buy-btn"
                onClick={buyNow}
                disabled={!product.inStock}
              >
                {product.inStock ? '⚡ Buy Now' : '⊘ Out of Stock'}
              </button>
              <button
                className={`pd-wish-btn ${inWish ? 'on' : ''}`}
                onClick={toggleWish}
                aria-label="Toggle wishlist"
              >
                {inWish ? '❤️' : '🤍'}
              </button>
            </div>

            {inCart && (
              <button className="pd-view-cart-btn" onClick={() => nav('/cart')}>
                Go to Cart & Checkout →
              </button>
            )}

            {isDemo && (
              <div className="pd-demo-warn">
                ⚠️ Demo mode — purchasing is disabled.{' '}
                <button onClick={() => { localStorage.removeItem('ax_auth'); nav('/login'); }}>
                  Create a free account →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Info Tabs ── */}
      <div className="pd-tabs-wrap">
        <div className="pd-tabs">
          {[
            { id: 'description', label: '📋 Description' },
            { id: 'specs', label: '⚙️ Specifications' },
            { id: 'reviews', label: `⭐ Reviews (${product.reviews.toLocaleString()})` },
          ].map(t => (
            <button
              key={t.id}
              className={`pd-tab ${tab === t.id ? 'on' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="pd-tab-content">

          {/* Description tab */}
          {tab === 'description' && (
            <div className="pd-tab-body fade-up">
              <p className="pd-long-desc">{product.desc}</p>
              <div className="pd-features">
                {[
                  'Premium quality materials tested to the highest standards',
                  'Ergonomic design reduces fatigue during long training sessions',
                  'Compatible with all standard fitness equipment',
                  'Easy to clean and maintain for long-term use',
                  `1-year manufacturer warranty from ${new Date().getFullYear()}`,
                ].map((f, i) => (
                  <div key={i} className="pd-feature">
                    <span className="pd-feature-tick">✓</span>
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Specs tab */}
          {tab === 'specs' && (
            <div className="pd-tab-body fade-up">
              <table className="pd-spec-table">
                <tbody>
                  {Object.entries(product.specs).map(([k, v]) => (
                    <tr key={k}>
                      <td className="pd-sk">{k}</td>
                      <td className="pd-sv">{v}</td>
                    </tr>
                  ))}
                  <tr>
                    <td className="pd-sk">SKU</td>
                    <td className="pd-sv">{product.sku}</td>
                  </tr>
                  <tr>
                    <td className="pd-sk">Category</td>
                    <td className="pd-sv">{product.cat}</td>
                  </tr>
                  <tr>
                    <td className="pd-sk">Availability</td>
                    <td className="pd-sv" style={{ color: product.inStock ? 'var(--green)' : 'var(--red)' }}>
                      {product.inStock ? '● In Stock' : '○ Out of Stock'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {/* Reviews tab */}
          {tab === 'reviews' && (
            <div className="pd-tab-body fade-up">
              <div className="pd-rev-summary">
                <div className="pd-rev-score-box">
                  <span className="pd-rev-big-num">{product.rating}</span>
                  <Stars r={product.rating} size="lg" />
                  <span className="pd-rev-total-lbl">{product.reviews.toLocaleString()} ratings</span>
                </div>
                <RatingBars reviews={product.reviews} />
              </div>

              <div className="pd-rev-list">
                {reviews.map((rv, i) => (
                  <div key={i} className="pd-rev-item">
                    <div className="pd-rev-head">
                      <div className="pd-rev-avatar">{rv.name[0]}</div>
                      <div className="pd-rev-info">
                        <span className="pd-rev-name">{rv.name}</span>
                        {rv.verified && <span className="pd-rev-verified">✓ Verified</span>}
                      </div>
                      <div className="pd-rev-right">
                        <Stars r={rv.rating} />
                        <span className="pd-rev-date">{rv.date}</span>
                      </div>
                    </div>
                    <p className="pd-rev-text">{rv.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Related ── */}
      {related.length > 0 && (
        <section className="pd-related">
          <h2 className="pd-related-h">More in {product.cat}</h2>
          <div className="pd-related-grid">
            {related.map(p => {
              const d = Math.round((1 - p.price / p.orig) * 100);
              return (
                <div
                  key={p.id}
                  className="pd-rel-card"
                  onClick={() => nav(`/shop/product/${p.id}`)}
                >
                  <div className="pd-rel-img-wrap">
                    <img
                      src={p.img} alt={p.name}
                      className="pd-rel-img"
                      onError={e => { e.target.src = FALLBACK; }}
                    />
                    {p.badge && <span className="pd-rel-badge">{p.badge}</span>}
                  </div>
                  <div className="pd-rel-body">
                    <div className="pd-rel-name">{p.name}</div>
                    <div className="pd-rel-pricing">
                      <span className="pd-rel-price">₹{p.price.toLocaleString('en-IN')}</span>
                      {d > 0 && <span className="pd-rel-disc">−{d}%</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <div className={`toast ${toast ? 'show' : ''}`}>{toast}</div>
    </div>
  );
}
