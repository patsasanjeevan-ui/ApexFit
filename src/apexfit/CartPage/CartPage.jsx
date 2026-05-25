import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLS } from '../hooks/useLS.js';
import './CartPage.css';

const PAY_METHODS = [
  { id:'apexpay', icon:'💳', name:'Wallet',       sub:'Instant · Earn cashback', color:'var(--blue)' },
  { id:'upi',     icon:'📱', name:'UPI',                  sub:'GPay · PhonePe · Paytm',  color:'var(--green)' },
  { id:'card',    icon:'🏧', name:'Debit / Credit Card',  sub:'Visa · Mastercard · RuPay',color:'var(--purple)' },
  { id:'netbank', icon:'🏦', name:'Net Banking',          sub:'All major banks',          color:'var(--teal)' },
  { id:'emi',     icon:'📅', name:'EMI (0% interest)',    sub:'3 / 6 / 12 months',        color:'var(--amber)' },
  { id:'cod',     icon:'💵', name:'Cash on Delivery',     sub:'Pay when delivered',       color:'var(--brand)' },
];

const BANKS = ['SBI','HDFC Bank','ICICI Bank','Axis Bank','Kotak Bank','Bank of Baroda','PNB','Yes Bank'];
const EMI_PLANS = [
  { months:3,  rate:0,  note:'No extra cost' },
  { months:6,  rate:0,  note:'No extra cost' },
  { months:12, rate:1.5,note:'1.5% per month' },
];

function UpiCheckoutModal({ total, onSuccess, onClose }) {
  const [upi, setUpi] = useState('');
  const [step, setStep] = useState('input');
  const verify = () => {
    if (!upi.trim()) return;
    setStep('pending');
    setTimeout(() => setStep('done'), 2500);
  };
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()} style={{maxWidth:400}}>
        <div className="modal-head"><div className="modal-title">📱 UPI Payment</div><button className="modal-x" onClick={onClose}>✕</button></div>
        {step==='input'&&(<>
          <div style={{textAlign:'center',padding:'8px 0 16px'}}>
            <div style={{fontSize:'1.8rem',fontFamily:'var(--mono)',fontWeight:800,color:'var(--green)'}}>₹{total?.toLocaleString('en-IN')}</div>
          </div>
          <div className="input-group"><label>UPI ID or Mobile</label>
            <input value={upi} onChange={e=>setUpi(e.target.value)} placeholder="yourname@upi or 9876543210" autoFocus/>
          </div>
          <div className="cp-upi-apps">
            {[['🟢','GPay'],['🟣','PhonePe'],['🔵','Paytm'],['🟠','BHIM']].map(([e,n])=>(
              <button key={n} className="cp-upi-btn" onClick={()=>setUpi('demo@'+n.toLowerCase())}>{e} {n}</button>
            ))}
          </div>
          <button className="btn btn-primary btn-lg" style={{width:'100%',marginTop:12}} onClick={verify} disabled={!upi.trim()}>Verify & Pay →</button>
        </>)}
        {step==='pending'&&(<div style={{textAlign:'center',padding:'40px 16px'}}>
          <div style={{fontSize:'2rem',marginBottom:12,animation:'spin 1s linear infinite',display:'inline-block'}}>⏳</div>
          <div style={{fontWeight:700}}>Awaiting approval in your UPI app…</div>
        </div>)}
        {step==='done'&&(<div style={{textAlign:'center',padding:'32px 16px'}}>
          <div style={{fontSize:'3rem',marginBottom:12}}>✅</div>
          <div style={{fontWeight:700,color:'var(--green)',marginBottom:4}}>Payment Approved!</div>
          <button className="btn btn-primary" style={{marginTop:12}} onClick={onSuccess}>Confirm Order →</button>
        </div>)}
      </div>
    </div>
  );
}

function CardCheckoutModal({ total, onSuccess, onClose }) {
  const [form, setForm] = useState({num:'',name:'',exp:'',cvv:''});
  const [step, setStep] = useState('input');
  const fmt = v => v.replace(/\D/g,'').replace(/(.{4})/g,'$1 ').trim().slice(0,19);
  const fmtExp = v => v.replace(/\D/g,'').replace(/^(\d{2})(\d)/,'$1/$2').slice(0,5);
  const pay = () => {
    if (form.num.replace(/\s/g,'').length<16||!form.name||form.exp.length<5||form.cvv.length<3) return;
    setStep('processing'); setTimeout(()=>setStep('otp'),2000);
  };
  const [otp, setOtp] = useState('');
  const verifyOtp = () => { setStep('done'); };
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()} style={{maxWidth:440}}>
        <div className="modal-head"><div className="modal-title">💳 Card Payment</div><button className="modal-x" onClick={onClose}>✕</button></div>
        {step==='input'&&(<>
          <div className="cp-card-preview">
            <div className="cp-card-num">{form.num||'•••• •••• •••• ••••'}</div>
            <div className="cp-card-row"><span>{form.name||'CARDHOLDER'}</span><span>{form.exp||'MM/YY'}</span></div>
          </div>
          <div className="input-group"><label>Card Number</label>
            <input value={form.num} onChange={e=>setForm(f=>({...f,num:fmt(e.target.value)}))} placeholder="1234 5678 9012 3456" maxLength={19}/>
          </div>
          <div className="input-group"><label>Cardholder Name</label>
            <input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value.toUpperCase()}))} placeholder="AS ON CARD"/>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
            <div className="input-group"><label>Expiry (MM/YY)</label>
              <input value={form.exp} onChange={e=>setForm(f=>({...f,exp:fmtExp(e.target.value)}))} placeholder="MM/YY" maxLength={5}/>
            </div>
            <div className="input-group"><label>CVV</label>
              <input type="password" value={form.cvv} onChange={e=>setForm(f=>({...f,cvv:e.target.value.replace(/\D/g,'').slice(0,4)}))} placeholder="•••"/>
            </div>
          </div>
          <button className="btn btn-primary btn-lg" style={{width:'100%'}} onClick={pay}>Pay ₹{total?.toLocaleString('en-IN')} →</button>
          <div style={{fontSize:'0.68rem',color:'var(--text-3)',textAlign:'center',marginTop:6}}>🔒 256-bit SSL · PCI DSS compliant</div>
        </>)}
        {step==='processing'&&(<div style={{textAlign:'center',padding:'40px'}}>
          <span className="spinner" style={{width:32,height:32,borderWidth:3,borderTopColor:'var(--brand)',display:'inline-block',marginBottom:12}}/><br/>
          <div style={{fontWeight:700}}>Processing…</div>
        </div>)}
        {step==='otp'&&(<>
          <p style={{fontSize:'0.82rem',color:'var(--text-2)',marginBottom:14}}>Enter OTP sent to your registered mobile:</p>
          <div className="input-group"><label>OTP</label>
            <input type="number" value={otp} onChange={e=>setOtp(e.target.value.slice(0,6))} placeholder="6-digit OTP" autoFocus/>
          </div>
          <button className="btn btn-primary btn-lg" style={{width:'100%'}} onClick={verifyOtp} disabled={otp.length<4}>Verify OTP →</button>
        </>)}
        {step==='done'&&(<div style={{textAlign:'center',padding:'32px'}}>
          <div style={{fontSize:'3rem',marginBottom:12}}>✅</div>
          <div style={{fontWeight:700,color:'var(--green)',marginBottom:4}}>Payment Successful!</div>
          <button className="btn btn-primary" style={{marginTop:12}} onClick={onSuccess}>Confirm Order →</button>
        </div>)}
      </div>
    </div>
  );
}

function NetBankCheckoutModal({ total, onSuccess, onClose }) {
  const [bank, setBank] = useState('');
  const [step, setStep] = useState('select');
  const proceed = () => { if(!bank) return; setStep('redirect'); setTimeout(()=>setStep('done'),2500); };
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()} style={{maxWidth:420}}>
        <div className="modal-head"><div className="modal-title">🏦 Net Banking</div><button className="modal-x" onClick={onClose}>✕</button></div>
        <div style={{ fontSize:'0.9rem', color:'var(--text-3)', padding:'0 16px 10px' }}>
          Total amount: ₹{total.toLocaleString('en-IN')}
        </div>
        {step==='select'&&(<>
          <div className="input-group"><label>Select Bank</label>
            <select value={bank} onChange={e=>setBank(e.target.value)}>
              <option value="">-- Choose your bank --</option>
              {BANKS.map(b=><option key={b}>{b}</option>)}
            </select>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,margin:'4px 0 14px'}}>
            {BANKS.slice(0,4).map(b=>(
              <button key={b} className={`cp-bank-btn ${bank===b?'on':''}`} onClick={()=>setBank(b)}>{b}</button>
            ))}
          </div>
          <button className="btn btn-primary btn-lg" style={{width:'100%'}} onClick={proceed} disabled={!bank}>Go to {bank||'Bank'} →</button>
        </>)}
        {step==='redirect'&&(<div style={{textAlign:'center',padding:'40px'}}>
          <div style={{fontSize:'2rem',marginBottom:12,animation:'spin 1s linear infinite',display:'inline-block'}}>🔄</div>
          <div style={{fontWeight:700}}>Redirecting to {bank}…</div>
          <div style={{fontSize:'0.78rem',color:'var(--text-2)',marginTop:4}}>Simulating bank gateway</div>
        </div>)}
        {step==='done'&&(<div style={{textAlign:'center',padding:'32px'}}>
          <div style={{fontSize:'3rem',marginBottom:12}}>✅</div>
          <div style={{fontWeight:700,color:'var(--green)',marginBottom:4}}>Transfer Complete!</div>
          <button className="btn btn-primary" style={{marginTop:12}} onClick={onSuccess}>Confirm Order →</button>
        </div>)}
      </div>
    </div>
  );
}

function EmiModal({ total, onSuccess, onClose }) {
  const [plan, setPlan] = useState(0);
  const chosen = EMI_PLANS[plan];
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()} style={{maxWidth:420}}>
        <div className="modal-head"><div className="modal-title">📅 EMI Options</div><button className="modal-x" onClick={onClose}>✕</button></div>
        <div style={{display:'flex',flexDirection:'column',gap:10,marginBottom:16}}>
          {EMI_PLANS.map((p,i)=>(
            <div key={i} className={`cp-emi-card ${plan===i?'on':''}`} onClick={()=>setPlan(i)}>
              <div><div style={{fontWeight:700}}>{p.months} Months</div><div style={{fontSize:'0.72rem',color:'var(--text-3)'}}>{p.note}</div></div>
              <div style={{textAlign:'right'}}>
                <div style={{fontFamily:'var(--mono)',fontWeight:800,color:'var(--green)'}}>₹{Math.ceil((total*(1+p.rate/100*p.months))/p.months).toLocaleString('en-IN')}/mo</div>
                <div style={{fontSize:'0.68rem',color:'var(--text-3)'}}>Total ₹{Math.ceil(total*(1+p.rate/100*p.months)).toLocaleString('en-IN')}</div>
              </div>
            </div>
          ))}
        </div>
        <button className="btn btn-primary btn-lg" style={{width:'100%'}} onClick={onSuccess}>Confirm {chosen.months}-Month EMI →</button>
      </div>
    </div>
  );
}

export default function CartPage() {
  const nav = useNavigate();
  const isDemo = localStorage.getItem('ax_demo') === 'yes';
  const [cart, setCart]     = useLS('fw_cart', []);
  const [, setOrders] = useLS('fw_orders', []);
  const [wallet, setWallet] = useLS('fw_wallet', { balance:0, coins:0 });
  const [, setTxns]     = useLS('fw_txns', []);
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [payMethod, setPayMethod] = useState('apexpay');
  const [payModal, setPayModal] = useState(false);
  const [toast, setToast]   = useState('');
  const [address, setAddress] = useState('');
  const [addrOpen, setAddrOpen] = useState(false);

  const showT = msg => { setToast(msg); setTimeout(()=>setToast(''),3500); };

  const updateQty = (id, delta) => setCart(c => c.map(i => {
    if (i.id !== id) return i;
    const newQty = Math.min(10, Math.max(1, (i.qty || 1) + delta));
    if (delta > 0 && (i.qty || 1) >= 10) {
      setTimeout(() => showT('⚠️ Maximum 10 units allowed per product'), 0);
      return i;
    }
    return { ...i, qty: newQty };
  }));
  const remove = (id) => { setCart(c => c.filter(i=>i.id!==id)); showT('🗑 Item removed'); };

  const subtotal = cart.reduce((a,i) => a+(i.price*(i.qty||1)), 0);
  const delivery = payMethod==='cod' ? 49 : subtotal>=999 ? 0 : 99;
  const codCharge = payMethod==='cod' ? 25 : 0;
  const discAmt   = Math.round(subtotal * discount/100);
  const total     = subtotal + delivery + codCharge - discAmt;
  const coins     = Math.floor(total/50);

  const applyCoupon = () => {
    const c = coupon.toUpperCase();
    if (c==='APEX10') { setDiscount(10); showT('✅ 10% discount applied!'); }
    else if (c==='APEX20') { setDiscount(20); showT('✅ 20% discount applied!'); }
    else if (c==='FREESHIP') { showT('✅ Free shipping applied!'); }
    else showT('❌ Invalid coupon code');
  };

  const initCheckout = () => {
    if (isDemo) { showT('⚠️ Demo users cannot place orders — please create a free account'); return; }
    if (cart.length===0) return;
    if (!address.trim()) { setAddrOpen(true); return; }
    if (payMethod==='apexpay' && total>(wallet.balance||0)) { showT('⚠️ Insufficient Wallet balance'); return; }
    if (payMethod==='apexpay') { placeOrder(); return; }
    setPayModal(true);
  };

  const placeOrder = () => {
    const userEmail = localStorage.getItem('ax_email') || '';
    const userName  = localStorage.getItem('ax_user')  || '';
    const profileRaw = localStorage.getItem(`fw_profile:${userEmail}`);
    const profileData = profileRaw ? JSON.parse(profileRaw) : {};
    const order = {
      id:`APX${Date.now()}`, items:cart, total, coins,
      payMethod, status:'Pending',
      adminAccepted: false, adminRejected: false,
      placedAt: new Date().toISOString(),
      date: new Date().toISOString(),
      address: address || 'Hyderabad, Telangana 500001',
      userEmail, userName,
      userPhone: profileData.phone || '',
    };
    setOrders(o => [order,...o]);
    if (payMethod==='apexpay') {
      setWallet(w => ({...w, balance:(w.balance||0)-total, coins:(w.coins||0)+coins}));
      setTxns(t => [{desc:`Order #${order.id}`,amount:total,type:'debit',date:new Date().toISOString()},...t]);
    } else {
      // Add coins for non-wallet payment too
      setWallet(w => ({...w, coins:(w.coins||0)+coins}));
    }
    setCart([]);
    setPayModal(false);
    showT(`✅ Order placed! Awaiting admin confirmation. +${coins} ApexCoins 🪙`);
    setTimeout(()=>nav('/orders'),1500);
  };

  const fallback='https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=200&q=80';

  return (
    <div className="page cp-page fade-up">
      {isDemo&&(
        <div className="wp-demo-banner" style={{marginBottom:16}}>
          ⚠️ <strong>Demo Mode:</strong> Purchasing is disabled. <a href="/login" onClick={e=>{e.preventDefault();localStorage.removeItem('ax_auth');window.location.href='/login';}}>Create a free account →</a>
        </div>
      )}

      <div className="ph">
        <div><div className="ph-title">My Cart</div>
          <div className="ph-sub">{cart.length} item{cart.length!==1?'s':''} · Choose your payment method</div>
        </div>
        <div style={{display:'flex',gap:8}}>
          <button className="btn btn-ghost btn-sm" onClick={()=>nav('/shop')}>← Continue Shopping</button>
          <button className="btn btn-ghost btn-sm" onClick={()=>nav('/wishlist')}>❤️ Wishlist</button>
        </div>
      </div>

      {cart.length===0 ? (
        <div className="empty" style={{padding:'80px 24px'}}>
          <div className="ico">🛒</div><h3>Your cart is empty</h3>
          <p>Add items from the store to get started</p>
          <button className="btn btn-primary" style={{marginTop:16}} onClick={()=>nav('/shop')}>Browse Store →</button>
        </div>
      ) : (
        <div className="cp-grid">
          {/* Items */}
          <div>
            {cart.map(item=>(
              <div className="cp-item" key={item.id}>
                <img src={item.img||fallback} alt={item.name} className="cp-img" onError={e=>{e.target.src=fallback;}}/>
                <div className="cp-info">
                  <div className="cp-cat">{item.cat}</div>
                  <div className="cp-name">{item.name}</div>
                  <div className="cp-qty-row">
                    <button className="cp-qty-btn" onClick={()=>updateQty(item.id,-1)}>−</button>
                    <span className="cp-qty">{item.qty||1}</span>
                    <button className="cp-qty-btn" onClick={()=>updateQty(item.id,+1)}>+</button>
                    <span style={{fontSize:'0.72rem',color:'var(--text-3)',marginLeft:4}}>₹{item.price.toLocaleString('en-IN')} each</span>
                  </div>
                </div>
                <div className="cp-item-right">
                  <div className="cp-item-price">₹{(item.price*(item.qty||1)).toLocaleString('en-IN')}</div>
                  <button className="cp-del-btn" onClick={()=>remove(item.id)}>🗑</button>
                </div>
              </div>
            ))}

            {/* Payment Method Selection */}
            <div className="cp-pay-section">
              <div className="cp-pay-title">Choose Payment Method</div>
              <div className="cp-pay-grid">
                {PAY_METHODS.map(m=>(
                  <div key={m.id} className={`cp-pay-card ${payMethod===m.id?'on':''}`}
                    style={payMethod===m.id?{'--pm-color':m.color}:{}} onClick={()=>setPayMethod(m.id)}>
                    <div className="cp-pay-ico" style={{color:m.color}}>{m.icon}</div>
                    <div className="cp-pay-info">
                      <div className="cp-pay-name">{m.name}</div>
                      <div className="cp-pay-sub">{m.sub}</div>
                    </div>
                    {payMethod===m.id&&<div className="cp-pay-check">✓</div>}
                  </div>
                ))}
              </div>
              {payMethod==='cod'&&(
                <div style={{background:'var(--amber-bg)',border:'1px solid var(--amber-line)',borderRadius:'var(--r-md)',padding:'10px 14px',marginTop:10,fontSize:'0.76rem',color:'var(--amber)'}}>
                  📦 Cash on Delivery: ₹49 delivery + ₹25 COD charge applies
                </div>
              )}
              {payMethod==='apexpay'&&(
                <div style={{background:'var(--blue-bg)',border:'1px solid var(--blue-line)',borderRadius:'var(--r-md)',padding:'10px 14px',marginTop:10,fontSize:'0.76rem',color:'var(--blue)'}}>
                  💳 Wallet Balance: <strong>₹{(wallet.balance||0).toLocaleString('en-IN')}</strong>
                  {total>(wallet.balance||0)&&<span style={{color:'var(--red)',marginLeft:8}}>⚠️ Insufficient — <span style={{cursor:'pointer',textDecoration:'underline'}} onClick={()=>nav('/wallet')}>Top up</span></span>}
                </div>
              )}
            </div>
          </div>

          {/* Summary */}
          <div className="cp-summary">
            <div className="cp-sum-title">Order Summary</div>
            <div className="cp-sum-row"><span>Subtotal ({cart.length} items)</span><span>₹{subtotal.toLocaleString('en-IN')}</span></div>
            <div className="cp-sum-row"><span>Delivery</span>
              <span style={{color:delivery===0?'var(--green)':''}}>{delivery===0?'FREE':'₹'+delivery}</span>
            </div>
            {payMethod==='cod'&&<div className="cp-sum-row"><span>COD Charge</span><span>₹{codCharge}</span></div>}
            {discAmt>0&&<div className="cp-sum-row"><span>Discount</span><span style={{color:'var(--green)'}}>−₹{discAmt.toLocaleString('en-IN')}</span></div>}
            <div className="cp-sum-row total"><span>Total</span><span>₹{total.toLocaleString('en-IN')}</span></div>

            <div style={{marginBottom:14}}>
              <div style={{fontSize:'0.7rem',color:'var(--text-3)',marginBottom:6,fontWeight:600,textTransform:'uppercase',letterSpacing:'0.08em'}}>Coupon Code</div>
              <div className="cp-coupon">
                <input placeholder="APEX10, APEX20, FREESHIP" value={coupon} onChange={e=>setCoupon(e.target.value)} onKeyDown={e=>e.key==='Enter'&&applyCoupon()}/>
                <button className="btn btn-ghost btn-sm" onClick={applyCoupon}>Apply</button>
              </div>
            </div>

            {/* Delivery address */}
            <div style={{marginBottom:14}}>
              <div style={{fontSize:'0.7rem',color:'var(--text-3)',marginBottom:6,fontWeight:600,textTransform:'uppercase',letterSpacing:'0.08em'}}>Delivery Address</div>
              {address ? (
                <div style={{background:'var(--bg-raised)',border:'1px solid var(--line)',borderRadius:'var(--r-md)',padding:'10px 12px',fontSize:'0.78rem',display:'flex',justifyContent:'space-between',alignItems:'flex-start',gap:8}}>
                  <span>{address}</span>
                  <button className="btn btn-ghost btn-sm" style={{flexShrink:0,padding:'3px 8px'}} onClick={()=>setAddrOpen(true)}>Edit</button>
                </div>
              ) : (
                <button className="btn btn-secondary" style={{width:'100%'}} onClick={()=>setAddrOpen(true)}>
                  📍 Add Delivery Address
                </button>
              )}
            </div>

            <button className="cp-checkout-btn"
              onClick={initCheckout}
              disabled={(payMethod==='apexpay'&&total>(wallet.balance||0))||isDemo}>
              {isDemo?'🔒 Requires Account':
               payMethod==='apexpay'&&total>(wallet.balance||0)?'⚠️ Insufficient Balance':
               payMethod==='cod'?'📦 Place COD Order →':
               `⚡ Pay ₹${total.toLocaleString('en-IN')} →`}
            </button>

            <div className="cp-sum-perks">
              <div className="cp-sum-perk">🪙 Earn {coins} ApexCoins on this order</div>
              <div className="cp-sum-perk">🚚 {delivery===0?'Free delivery applied!':'Free delivery above ₹999'}</div>
              <div className="cp-sum-perk">🔄 30-day hassle-free returns</div>
              <div className="cp-sum-perk">🔒 100% secure checkout</div>
            </div>
          </div>
        </div>
      )}

      {/* Address Modal */}
      {addrOpen&&(
        <div className="overlay" onClick={()=>setAddrOpen(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()} style={{maxWidth:460}}>
            <div className="modal-head"><div className="modal-title">📍 Delivery Address</div><button className="modal-x" onClick={()=>setAddrOpen(false)}>✕</button></div>
            <div className="input-group"><label>Full Name</label><input placeholder="Recipient name"/></div>
            <div className="input-group"><label>Phone</label><input type="tel" placeholder="10-digit mobile number"/></div>
            <div className="input-group"><label>Flat / House / Building</label><input placeholder="e.g. Flat 4B, Green Residency"/></div>
            <div className="input-group"><label>Street / Area / Locality</label><input placeholder="e.g. Banjara Hills, Road No. 12"/></div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
              <div className="input-group"><label>City</label><input placeholder="e.g. Hyderabad"/></div>
              <div className="input-group"><label>PIN Code</label><input type="number" placeholder="500001"/></div>
            </div>
            <div className="input-group"><label>State</label>
              <select><option>Telangana</option><option>Maharashtra</option><option>Karnataka</option><option>Tamil Nadu</option><option>Delhi</option><option>Uttar Pradesh</option><option>Gujarat</option><option>Rajasthan</option></select>
            </div>
            <button className="btn btn-primary btn-lg" style={{width:'100%'}} onClick={()=>{
              setAddress('Hyderabad, Telangana 500001'); setAddrOpen(false); showT('✅ Address saved!');
            }}>Save Address →</button>
          </div>
        </div>
      )}

      {/* Pay modals */}
      {payModal&&payMethod==='upi'&&    <UpiCheckoutModal    total={total} onSuccess={placeOrder} onClose={()=>setPayModal(false)}/>}
      {payModal&&payMethod==='card'&&   <CardCheckoutModal   total={total} onSuccess={placeOrder} onClose={()=>setPayModal(false)}/>}
      {payModal&&payMethod==='netbank'&&<NetBankCheckoutModal total={total} onSuccess={placeOrder} onClose={()=>setPayModal(false)}/>}
      {payModal&&payMethod==='emi'&&    <EmiModal            total={total} onSuccess={placeOrder} onClose={()=>setPayModal(false)}/>}

      <div className={`toast ${toast?'show':''}`}>{toast}</div>
    </div>
  );
}
