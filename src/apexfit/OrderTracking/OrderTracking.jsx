import { useNavigate } from 'react-router-dom';
import { useLS } from '../hooks/useLS.js';
import './OrderTracking.css';

const STEPS = ['Placed', 'Admin Review', 'Confirmed', 'Shipped', 'Delivered'];
const STATUS_IDX = { Pending: 1, Processing: 1, Confirmed: 3, Shipped: 4, Delivered: 5, Cancelled: 0 };

export default function OrderTracking() {
  const nav = useNavigate();
  const [orders] = useLS('fw_orders', []);

  const fallback = 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=100&q=80';

  return (
    <div className="page ot-page fade-up">
      <div className="ph">
        <div>
          <div className="ph-title">My Orders</div>
          <div className="ph-sub">{orders.length} order{orders.length !== 1 ? 's' : ''} placed</div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => nav('/shop')}>Shop More →</button>
      </div>

      {orders.length === 0 ? (
        <div className="empty" style={{ padding: '80px 24px' }}>
          <div className="ico">📦</div>
          <h3>No orders yet</h3>
          <p>Your orders will appear here after you make a purchase</p>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => nav('/shop')}>Browse Store →</button>
        </div>
      ) : (
        orders.map(order => {
          const sIdx = STATUS_IDX[order.status] || 1;
          return (
            <div className="ot-order" key={order.id}>
              <div className="ot-order-head">
                <div>
                  <div className="ot-order-id">Order #{order.id}</div>
                  <div className="ot-order-date">
                    {new Date(order.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span className={`pill ${order.status === 'Delivered' ? 'pill-green' :
                      order.status === 'Shipped' ? 'pill-blue' :
                        order.status === 'Cancelled' ? 'pill-red' :
                          order.status === 'Confirmed' ? 'pill-brand' :
                            'pill-amber'}`}>
                    {order.status === 'Pending' ? '⏳ Awaiting Admin' : order.status}
                  </span>
                  <span style={{ fontFamily: 'var(--mono)', fontWeight: 700, fontSize: '0.9rem' }}>
                    ₹{(order.total || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Shipping info */}
              {order.estimatedShip && order.status !== 'Cancelled' && order.status !== 'Delivered' && (
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 12, padding: '10px 14px', background: 'var(--blue-bg)', border: '1px solid var(--blue-line)', borderRadius: 'var(--r)', fontSize: '0.85rem' }}>
                  <span>📅 <strong>Estimated Ship Date:</strong> {new Date(order.estimatedShip).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  {order.confirmedAt && <span>✅ <strong>Confirmed:</strong> {new Date(order.confirmedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>}
                </div>
              )}
              {order.shippedAt && (
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 12, padding: '10px 14px', background: 'var(--green-bg)', border: '1px solid var(--green-line)', borderRadius: 'var(--r)', fontSize: '0.85rem' }}>
                  <span>🚚 <strong>Shipped on:</strong> {new Date(order.shippedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  {order.deliveredAt && <span>📬 <strong>Delivered:</strong> {new Date(order.deliveredAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>}
                </div>
              )}

              {/* Steps */}
              <div className="ot-steps">
                {STEPS.map((step, i) => {
                  const done = i + 1 < sIdx;
                  const active = i + 1 === sIdx;
                  return (
                    <div key={step} className={`ot-step ${done ? 'done' : ''} ${active ? 'active' : ''}`}>
                      <div className="ot-step-dot">
                        {done ? '✓' : active ? '●' : i + 1}
                      </div>
                      <div className="ot-step-lbl">{step}</div>
                    </div>
                  );
                })}
              </div>

              {/* Items */}
              <div className="ot-items">
                {(order.items || []).map((item, i) => (
                  <div className="ot-item" key={i}>
                    <img src={item.img || fallback} alt={item.name} className="ot-item-img"
                      onError={e => { e.target.src = fallback; }} />
                    <div className="ot-item-info">
                      <div className="ot-item-name">{item.name}</div>
                      <div className="ot-item-qty">Qty: {item.qty || 1}</div>
                    </div>
                    <div className="ot-item-price">₹{(item.price * (item.qty || 1)).toLocaleString('en-IN')}</div>
                  </div>
                ))}
              </div>

              {order.coins > 0 && (
                <div style={{ marginTop: 12, fontSize: '0.76rem', color: 'var(--amber)', background: 'var(--amber-bg)', border: '1px solid var(--amber-line)', borderRadius: 'var(--r)', padding: '8px 12px' }}>
                  🪙 You earned {order.coins} ApexCoins on this order!
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
