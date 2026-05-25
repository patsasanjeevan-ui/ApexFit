import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLS } from '../hooks/useLS.js';
import './Wishlist.css';

export default function Wishlist() {
  const nav = useNavigate();
  const [wish, setWish] = useLS('fw_wishlist', []);
  const [cart, setCart] = useLS('fw_cart', []);
  const [toast, setToast] = useState('');

  const showT = msg => { setToast(msg); setTimeout(()=>setToast(''),3000); };
  const remove = id => { setWish(w=>w.filter(i=>i.id!==id)); showT('💔 Removed from wishlist'); };

  const moveToCart = item => {
    setCart(c=>{const e=c.find(i=>i.id===item.id);return e?c.map(i=>i.id===item.id?{...i,qty:(i.qty||1)+1}:i):[...c,{...item,qty:1}];});
    setWish(w=>w.filter(i=>i.id!==item.id));
    showT(`🛒 ${item.name} moved to cart!`);
  };

  const moveAll = () => {
    wish.forEach(item=>{setCart(c=>{const e=c.find(i=>i.id===item.id);return e?c.map(i=>i.id===item.id?{...i,qty:(i.qty||1)+1}:i):[...c,{...item,qty:1}];});});
    setWish([]);
    showT('🛒 All items moved to cart!');
  };

  const totalSaved = wish.reduce((a,i)=>a+(i.orig-i.price),0);
  const inCart = id => !!cart.find(i=>i.id===id);
  const fallback = 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&q=80';

  return (
    <div className="page wl-page fade-up">
      <div className="ph">
        <div>
          <div className="ph-title">Wishlist</div>
          <div className="ph-sub">{wish.length} saved item{wish.length!==1?'s':''}{totalSaved>0?` · Save ₹${totalSaved.toLocaleString('en-IN')} vs full price`:''}</div>
        </div>
        <div style={{display:'flex',gap:8}}>
          {wish.length>0&&<button className="btn btn-primary btn-sm" onClick={moveAll}>Move All to Cart</button>}
          <button className="btn btn-secondary btn-sm" onClick={()=>nav('/shop')}>Browse Store</button>
        </div>
      </div>

      {wish.length===0 ? (
        <div className="empty" style={{padding:'72px 24px'}}>
          <div className="ico">♡</div>
          <h3>Your wishlist is empty</h3>
          <p>Save items you love while browsing the store — they'll appear here</p>
          <button className="btn btn-primary" style={{marginTop:16}} onClick={()=>nav('/shop')}>Browse Store →</button>
        </div>
      ):(
        <div className="wl-grid">
          {wish.map(item=>{
            const disc=Math.round((1-(item.price/item.orig))*100);
            const added=inCart(item.id);
            return (
              <div className="wl-card" key={item.id}>
                <div className="wl-img-wrap">
                  <img src={item.img||fallback} alt={item.name} className="wl-img" loading="lazy"
                    onError={e=>{e.target.src=fallback;}}/>
                  {disc>0&&<span className="wl-disc">−{disc}%</span>}
                  <button className="wl-rm" onClick={()=>remove(item.id)} title="Remove">✕</button>
                </div>
                <div className="wl-body">
                  <div className="wl-cat">{item.cat}</div>
                  <div className="wl-name">{item.name}</div>
                  <div className="wl-stars">{'★'.repeat(Math.floor(item.rating||4))}<small> {item.rating}</small></div>
                  <div className="wl-prices">
                    <span className="wl-price">₹{item.price.toLocaleString('en-IN')}</span>
                    <span className="wl-orig">₹{item.orig.toLocaleString('en-IN')}</span>
                    <span className="wl-save">Save ₹{(item.orig-item.price).toLocaleString('en-IN')}</span>
                  </div>
                  <button className={`wl-add-btn ${added?'added':''}`} onClick={()=>moveToCart(item)}>
                    {added?'✓ Added to Cart':'Move to Cart'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className={`toast ${toast?'show':''}`}>{toast}</div>
    </div>
  );
}
