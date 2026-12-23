import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { auth } from '../firebase'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { products } from '../data/products'
import { LEGAL, LEGAL_UPDATED } from '../data/legal'

// Shop WhatsApp number with country code, without +. Example: '919876543210'
const SHOP_PHONE = ''

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap');
  *{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent}
  body{font-family:'Poppins',sans-serif;background:#fff8ea}
  .hdr{background:linear-gradient(135deg,#ff6a00,#ff9a1f);padding:30px 18px 34px;border-radius:0 0 38px 38px;display:flex;align-items:center;gap:14px;box-shadow:0 4px 14px rgba(255,106,0,0.3)}
  .avatar{width:72px;height:72px;border-radius:50%;background:white;border:3px solid white;display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0;font-size:34px}
  .logout{background:#fff3e0;color:#d32f2f;border:none;padding:8px 12px;border-radius:18px;font-weight:700;font-size:12px;cursor:pointer;font-family:'Poppins',sans-serif;display:flex;align-items:center;gap:5px;box-shadow:0 2px 6px rgba(0,0,0,0.15)}
  .quick{display:flex;gap:8px;padding:16px 12px 4px}
  .qcard{flex:1;background:white;border-radius:20px;padding:12px 4px 10px;text-align:center;box-shadow:0 3px 10px rgba(0,0,0,0.08);cursor:pointer;font-weight:700;font-size:12px;color:#1a1a1a}
  .qcard:active{transform:scale(0.97)}
  .fayda{margin:14px 12px 0;background:linear-gradient(135deg,#ffc928,#ffb300);border-radius:18px;padding:14px 16px;display:flex;align-items:center;gap:10px;box-shadow:0 3px 10px rgba(255,179,0,0.4)}
  .fayda-amt{background:#fff3cf;border-radius:14px;padding:8px 14px;font-weight:800;font-size:20px;color:#b71c1c;box-shadow:0 2px 6px rgba(0,0,0,0.12)}
  .sec-h{display:flex;align-items:center;gap:8px;margin:18px 16px 8px;font-weight:800;font-size:14px;color:#1a1a1a;letter-spacing:0.3px}
  .sec-h i{width:4px;height:18px;background:#d32f2f;border-radius:2px;display:block}
  .group{margin:0 12px;background:white;border-radius:18px;box-shadow:0 3px 10px rgba(0,0,0,0.07);overflow:hidden}
  .row{display:flex;align-items:center;justify-content:space-between;padding:13px 14px;border-bottom:1px solid #f3f3f3;cursor:pointer}
  .row:last-child{border-bottom:none}
  .row:active{background:#fff8ee}
  .ic{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0}
  .card{background:white;border-radius:16px;padding:14px;margin-bottom:12px;box-shadow:0 2px 8px rgba(0,0,0,0.07)}
  .field{width:100%;padding:12px 14px;border:1.5px solid #e5e5e5;border-radius:12px;font-size:14px;font-family:'Poppins',sans-serif;outline:none;background:white;margin-bottom:10px;color:#1a1a1a}
  .field:focus{border-color:#ff7a00}
  .main-btn{width:100%;padding:13px;background:linear-gradient(135deg,#ff6a00,#ff9a1f);color:white;border:none;border-radius:12px;font-weight:700;font-size:14px;cursor:pointer;font-family:'Poppins',sans-serif}
  .line-btn{padding:8px 14px;background:white;color:#e65100;border:1.5px solid #ff7a00;border-radius:10px;font-weight:600;font-size:12px;cursor:pointer;font-family:'Poppins',sans-serif}
  .bottom-nav{position:fixed;bottom:0;left:0;right:0;background:white;border-radius:20px 20px 0 0;box-shadow:0 -3px 14px rgba(0,0,0,0.12);display:flex;padding:8px 0 10px;z-index:150}
  .nav-item{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;padding:2px 0;position:relative}
`

const read = (key, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(key))
    return v ?? fallback
  } catch {
    return fallback
  }
}

const round2 = (n) => Math.round(n * 100) / 100

const NAV_ICONS = {
  Home: <><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /><path d="M10 20v-6h4v6" /></>,
  Search: <><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></>,
  Cart: <><circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" /><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 7H6" /></>,
  Wishlist: <path d="M12 21s-7.5-4.6-9.5-9.2C1.3 8.6 3 5 6.5 5c2 0 3.5 1 5.5 3 2-2 3.5-3 5.5-3C21 5 22.7 8.6 21.5 11.8 19.5 16.4 12 21 12 21z" />,
  Profile: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></>,
}

function NavIcon({ label, active }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill={active ? '#ffe2c2' : 'none'} stroke={active ? '#e65100' : '#666'} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      {NAV_ICONS[label]}
    </svg>
  )
}

const Ic = ({ children }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
)

const I = {
  list: <Ic><path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r="1" /><circle cx="4.5" cy="12" r="1" /><circle cx="4.5" cy="18" r="1" /></Ic>,
  pin: <Ic><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></Ic>,
  cash: <Ic><rect x="2" y="6" width="20" height="12" rx="2" /><circle cx="12" cy="12" r="3" /></Ic>,
  card: <Ic><rect x="2" y="5" width="20" height="14" rx="3" /><path d="M2 10h20" /></Ic>,
  book: <Ic><path d="M2 5c3-1 7-1 10 1 3-2 7-2 10-1v14c-3-1-7-1-10 1-3-2-7-2-10-1z" /><path d="M12 6v14" /></Ic>,
  headset: <Ic><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><rect x="3" y="14" width="4" height="6" rx="1.5" /><rect x="17" y="14" width="4" height="6" rx="1.5" /></Ic>,
}

function Pic({ file, emoji, size = 40 }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', height: size, minWidth: size }}>
      <img
        src={`/images/${file}`}
        alt=""
        onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling.style.display = 'inline' }}
        style={{ width: size, height: size, objectFit: 'contain' }}
      />
      <span style={{ display: 'none', fontSize: size - 8 }}>{emoji}</span>
    </span>
  )
}

function Sheet({ title, onBack, children }) {
  return (
    <div>
      <div style={{ background: 'linear-gradient(135deg,#ff6a00,#ff9a1f)', padding: '16px 18px', display: 'flex', alignItems: 'center', gap: '12px', position: 'sticky', top: 0, zIndex: 100, borderRadius: '0 0 22px 22px', boxShadow: '0 3px 10px rgba(255,106,0,0.3)' }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: 'white' }}>←</button>
        <div style={{ fontSize: '17px', fontWeight: '700', color: 'white' }}>{title}</div>
      </div>
      <div style={{ padding: '16px' }}>{children}</div>
    </div>
  )
}

function Empty({ icon, text }) {
  return (
    <div style={{ textAlign: 'center', padding: '50px 20px', color: '#888' }}>
      <div style={{ fontSize: '56px', marginBottom: '10px' }}>{icon}</div>
      <div style={{ fontSize: '14px' }}>{text}</div>
    </div>
  )
}

export default function Profile() {
  const navigate = useNavigate()
  const [view, setView] = useState(null)
  const [user, setUser] = useState(null)
  const [orders] = useState(() => read('orders', []))
  const [wish, setWish] = useState(() => read('wishlist', []))
  const [info, setInfo] = useState(() => read('deliveryInfo', { name: '', phone: '', address: '' }))
  const [msg, setMsg] = useState('')

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u))
    return unsub
  }, [])

  const wishProducts = products.filter(p => wish.includes(p.id))

  const savings = round2(
    orders.reduce((sum, o) => sum + o.items.reduce((a, i) => {
      const p = products.find(x => x.id === i.id)
      return a + (p ? Math.max(0, p.mrp - p.price) * i.qty : 0)
    }, 0), 0)
  )

  const removeWish = (id) => {
    const next = wish.filter(x => x !== id)
    setWish(next)
    localStorage.setItem('wishlist', JSON.stringify(next))
  }

  const addToCart = (id, qty = 1) => {
    const cart = read('cart', {})
    cart[id] = (cart[id] || 0) + qty
    localStorage.setItem('cart', JSON.stringify(cart))
  }

  const reorder = (o) => {
    o.items.forEach(i => addToCart(i.id, i.qty))
    navigate('/cart')
  }

  const saveInfo = () => {
    const phone = info.phone.replace(/\D/g, '')
    if (info.name.trim().length < 2) return setMsg('Please enter your name')
    if (phone.length !== 10) return setMsg('Please enter a valid 10-digit phone number')
    if (info.address.trim().length < 10) return setMsg('Please enter your full address')
    const clean = { name: info.name.trim(), phone, address: info.address.trim() }
    localStorage.setItem('deliveryInfo', JSON.stringify(clean))
    setInfo(clean)
    setMsg('✅ Address saved')
  }

  const deleteInfo = () => {
    localStorage.removeItem('deliveryInfo')
    setInfo({ name: '', phone: '', address: '' })
    setMsg('Address removed')
  }

  const openView = (v) => { setMsg(''); setView(v) }
  const back = () => setView(null)

  const waLink = SHOP_PHONE ? `https://wa.me/${SHOP_PHONE}?text=${encodeURIComponent('Hello, I need help with OMYangmart')}` : ''

  let content
  if (view === 'orders') {
    content = (
      <Sheet title="My Orders 📦" onBack={back}>
        {orders.length === 0 ? <Empty icon="📦" text="No orders yet" /> : orders.map(o => (
          <div key={o.orderId} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <div style={{ fontWeight: '700', fontSize: '14px' }}>#{o.orderId}</div>
              <div style={{ fontSize: '11px', fontWeight: '600', color: '#b8860b', background: '#fff6d6', padding: '3px 10px', borderRadius: '12px' }}>{o.status}</div>
            </div>
            <div style={{ fontSize: '11px', color: '#888', marginBottom: '8px' }}>{new Date(o.createdAt).toLocaleString('en-IN')}</div>
            {o.items.map(i => (
              <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#444', marginBottom: '3px' }}>
                <span>{i.name} × {i.qty}</span>
                <span>₹{round2(i.price * i.qty)}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #f0f0f0', marginTop: '8px', paddingTop: '8px', fontWeight: '700', fontSize: '14px' }}>
              <span>Total</span>
              <span style={{ color: '#e65100' }}>₹{o.total}</span>
            </div>
            <button className="line-btn" style={{ marginTop: '10px' }} onClick={() => reorder(o)}>🔁 Order again</button>
          </div>
        ))}
        {orders.length > 0 && <div style={{ fontSize: '11px', color: '#888', textAlign: 'center' }}>These orders are saved on this phone only.</div>}
      </Sheet>
    )
  } else if (view === 'wishlist') {
    content = (
      <Sheet title="Wishlist ❤️" onBack={back}>
        {wishProducts.length === 0 ? <Empty icon="❤️" text="Tap the 🤍 on a product to save it here" /> : wishProducts.map(p => (
          <div key={p.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '56px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <img src={p.image} alt={p.name} onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling.style.display = 'block' }} style={{ width: '56px', height: '56px', objectFit: 'contain' }} />
              <div style={{ fontSize: '36px', display: 'none' }}>{p.emoji}</div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '13px', fontWeight: '600' }}>{p.name}</div>
              <div style={{ fontSize: '14px', fontWeight: '700', color: '#e53935' }}>₹{p.price}</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <button className="line-btn" onClick={() => { addToCart(p.id); setMsg('🛒 ' + p.name + ' added to cart') }}>+ Cart</button>
              <button className="line-btn" style={{ color: '#d93025', borderColor: '#d93025' }} onClick={() => removeWish(p.id)}>Remove</button>
            </div>
          </div>
        ))}
        {msg && <div style={{ textAlign: 'center', fontSize: '12px', color: '#e65100', marginTop: '8px' }}>{msg}</div>}
      </Sheet>
    )
  } else if (view === 'offers') {
    content = (
      <Sheet title="Offers 🏷️" onBack={back}>
        {[
          { icon: '🚚', t: 'FREE Delivery', d: 'Free delivery on orders of ₹299 and above. A ₹20 delivery fee applies to smaller orders.' },
          { icon: '💰', t: 'Prices below MRP', d: 'Every product is priced below its MRP. Look for the % off badge on Home.' },
          { icon: '💵', t: 'Cash on Delivery', d: 'Pay when your order arrives. No advance payment needed.' },
        ].map(o => (
          <div key={o.t} className="card" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{ fontSize: '30px' }}>{o.icon}</div>
            <div>
              <div style={{ fontWeight: '700', fontSize: '14px' }}>{o.t}</div>
              <div style={{ fontSize: '12px', color: '#666', marginTop: '2px' }}>{o.d}</div>
            </div>
          </div>
        ))}
      </Sheet>
    )
  } else if (view === 'help') {
    content = (
      <Sheet title="Help & Support 💬" onBack={back}>
        <div className="card">
          <div style={{ fontWeight: '700', fontSize: '14px', marginBottom: '8px' }}>Talk to the shop</div>
          {SHOP_PHONE ? (
            <>
              <a href={waLink} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}><button className="main-btn" style={{ marginBottom: '10px' }}>💬 Message on WhatsApp</button></a>
              <a href={`tel:+${SHOP_PHONE}`} style={{ textDecoration: 'none' }}><button className="line-btn" style={{ width: '100%', padding: '12px' }}>📞 Call us</button></a>
            </>
          ) : (
            <div style={{ fontSize: '13px', color: '#888' }}>The shop contact number is not set yet.</div>
          )}
        </div>
        <div className="card">
          <div style={{ fontWeight: '700', fontSize: '14px', marginBottom: '8px' }}>📖 How to order</div>
          {['Add products to your cart from Home.', 'Tap View Cart at the bottom.', 'Enter your name, phone number and address.', 'Choose Cash on Delivery and tap Place Order.'].map((s, i) => (
            <div key={i} style={{ fontSize: '13px', color: '#444', marginBottom: '6px' }}>{i + 1}. {s}</div>
          ))}
        </div>
      </Sheet>
    )
  } else if (view === 'pay') {
    content = (
      <Sheet title="Payment Modes 💳" onBack={back}>
        <div className="card" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div style={{ fontSize: '30px' }}>💵</div>
          <div>
            <div style={{ fontWeight: '700', fontSize: '14px' }}>Cash on Delivery</div>
            <div style={{ fontSize: '12px', color: '#1a6b1a', marginTop: '2px' }}>Available ✅ Pay when your order arrives.</div>
          </div>
        </div>
        <div className="card" style={{ display: 'flex', gap: '12px', alignItems: 'center', opacity: 0.7 }}>
          <div style={{ fontSize: '30px' }}>📱</div>
          <div>
            <div style={{ fontWeight: '700', fontSize: '14px' }}>UPI / Card / Wallet</div>
            <div style={{ fontSize: '12px', color: '#888', marginTop: '2px' }}>Coming soon.</div>
          </div>
        </div>
      </Sheet>
    )
  } else if (view === 'addresses') {
    content = (
      <Sheet title="Delivery Address 📍" onBack={back}>
        <input className="field" placeholder="Your name" value={info.name} onChange={e => setInfo({ ...info, name: e.target.value })} />
        <input className="field" placeholder="Phone number (10 digit)" inputMode="numeric" maxLength={10} value={info.phone} onChange={e => setInfo({ ...info, phone: e.target.value.replace(/\D/g, '') })} />
        <textarea className="field" rows={3} placeholder="Full address (house no., street, area, landmark)" value={info.address} onChange={e => setInfo({ ...info, address: e.target.value })} />
        <button className="main-btn" onClick={saveInfo}>Save</button>
        {info.address && <button className="line-btn" style={{ width: '100%', padding: '12px', marginTop: '10px', color: '#d93025', borderColor: '#d93025' }} onClick={deleteInfo}>Remove address</button>}
        {msg && <div style={{ textAlign: 'center', fontSize: '13px', color: msg.startsWith('✅') ? '#1a6b1a' : '#d93025', marginTop: '12px' }}>{msg}</div>}
      </Sheet>
    )
      }
    if (LEGAL[view]) {
    content = (
      <Sheet title={LEGAL[view].title} onBack={back}>
        <div className="card">
          <div style={{ fontSize: '11px', color: '#888', marginBottom: '10px' }}>Last updated: {LEGAL_UPDATED}</div>
          {LEGAL[view].sections.map(s => (
            <div key={s.h} style={{ marginBottom: '14px' }}>
              <div style={{ fontWeight: '700', fontSize: '14px', color: '#1a1a1a', marginBottom: '4px' }}>{s.h}</div>
              {s.p.map((t, i) => <div key={i} style={{ fontSize: '13px', color: '#444', lineHeight: 1.55, marginBottom: '4px' }}>{t}</div>)}
            </div>
          ))}
        </div>
      </Sheet>
    )
    }
    const group = (title, rows) => (
    <>
      <div className="sec-h"><i />{title}</div>
      <div className="group">
        {rows.map(r => (
          <div key={r.label} className="row" onClick={r.onClick}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div className="ic" style={{ background: r.color }}>{r.icon}</div>
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#1a1a1a' }}>{r.label}</div>
                <div style={{ fontSize: '12px', color: '#777' }}>– {r.sub}</div>
              </div>
            </div>
            <span style={{ color: '#555', fontSize: '22px' }}>›</span>
          </div>
        ))}
      </div>
    </>
  )

  const main = (
    <>
      {/* Header */}
      <div className="hdr">
        <div className="avatar">
          <img
            src="/images/avatar.png"
            alt=""
            onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling.style.display = 'block' }}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <span style={{ display: 'none' }}>👤</span>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: '19px', fontWeight: '800', color: 'white', whiteSpace: 'nowrap' }}>My Account</div>
          {user ? (
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.95)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</div>
          ) : (
            <div style={{ fontSize: '13px', color: 'white', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => navigate('/login')}>Login / Register →</div>
          )}
        </div>
        {user && <button className="logout" onClick={() => signOut(auth)}>⎋ Logout</button>}
      </div>

      {/* Quick actions */}
      <div className="quick">
        {[
          { file: 'q-orders.png', icon: '📦', label: 'Orders', v: 'orders' },
          { file: 'q-wishlist.png', icon: '❤️', label: 'Wishlist', v: 'wishlist' },
          { file: 'q-offers.png', icon: '🏷️', label: 'Offers', v: 'offers' },
          { file: 'q-help.png', icon: '❓', label: 'Help', v: 'help' },
        ].map(item => (
          <div key={item.label} className="qcard" onClick={() => openView(item.v)}>
            <div style={{ marginBottom: '4px' }}><Pic file={item.file} emoji={item.icon} size={44} /></div>
            {item.label}
          </div>
        ))}
      </div>

      {/* Savings meter */}
      <div className="fayda">
        <Pic file="coins.png" emoji="🪙" size={52} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '17px', fontWeight: '800', color: '#b71c1c' }}>SAVINGS METER</div>
          <div style={{ fontSize: '12px', fontWeight: '500', color: '#4e342e' }}>Your lifetime savings</div>
        </div>
        <div className="fayda-amt">₹{savings}</div>
      </div>

      {group('ACCOUNT', [
        { icon: I.list, color: '#ff6a00', label: 'My List', sub: wish.length + ' saved items', onClick: () => openView('wishlist') },
        { icon: I.pin, color: '#2eaa4a', label: 'Delivery Address', sub: info.address ? 'Address saved' : 'No saved address', onClick: () => openView('addresses') },
      ])}

      {group('PAYMENT MODES', [
        { icon: I.cash, color: '#1976ff', label: 'Cash on Delivery', sub: 'Pay when delivered', onClick: () => openView('pay') },
        { icon: I.card, color: '#6a3de8', label: 'UPI / Card / Wallet', sub: 'Coming soon', onClick: () => openView('pay') },
      ])}

          {group('HELP & SUPPORT', [
        { icon: I.book, color: '#2eaa4a', label: 'Guide', sub: 'How to use OMYangmart', onClick: () => openView('help') },
        { icon: I.headset, color: '#1976ff', label: 'Customer Support', sub: 'WhatsApp / Call', onClick: () => openView('help') },
      ])}

      {group('LEGAL', [
        { icon: <Ic><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /></Ic>, color: '#ff6a00', label: 'Privacy Policy', sub: 'How we use your data', onClick: () => openView('privacy') },
        { icon: <Ic><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></Ic>, color: '#6a3de8', label: 'Terms & Conditions', sub: 'Rules for using OMYangmart', onClick: () => openView('terms') },
        { icon: <Ic><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></Ic>, color: '#2eaa4a', label: 'Refund & Delivery Policy', sub: 'Cancellation, refund, delivery', onClick: () => openView('refund') },
        { icon: <Ic><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.5" /></Ic>, color: '#1976ff', label: 'About & Contact', sub: 'Shop details', onClick: () => openView('about') },
      ])}
    </>
  )

  const navItems = [
    { label: 'Home', onClick: () => navigate('/') },
    { label: 'Search', onClick: () => navigate('/') },
    { label: 'Cart', onClick: () => navigate('/cart') },
    { label: 'Wishlist', onClick: () => openView('wishlist') },
    { label: 'Profile', active: !view || view === 'orders' || view === 'offers' || view === 'help' || view === 'pay' || view === 'addresses', onClick: () => setView(null) },
  ]

  return (
    <div style={{ background: '#fff8ea', minHeight: '100vh', fontFamily: 'Poppins,sans-serif', paddingBottom: '100px' }}>
      <style>{styles}</style>

      {view ? content : main}

      <div className="bottom-nav">
        {navItems.map(item => (
          <div key={item.label} className="nav-item" onClick={item.onClick}>
            <NavIcon label={item.label} active={item.label === 'Wishlist' ? view === 'wishlist' : item.active} />
            <span style={{ fontSize: '10px', color: (item.label === 'Wishlist' ? view === 'wishlist' : item.active) ? '#e65100' : '#666', fontWeight: (item.label === 'Wishlist' ? view === 'wishlist' : item.active) ? '700' : '500' }}>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
    }
