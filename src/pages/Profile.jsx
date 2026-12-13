import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { auth } from '../firebase'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { products } from '../data/products'

// Dukaan ka WhatsApp number yahan likho, country code ke sath bina + ke. Jaise: '919876543210'
const SHOP_PHONE = ''

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:'Poppins',sans-serif;background:#f5f5f5}
  .menu-item{display:flex;align-items:center;justify-content:space-between;padding:16px 20px;background:white;border-bottom:1px solid #f0f0f0;cursor:pointer}
  .menu-item:active{background:#f9f9f9}
  .icon-box{width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:20px}
  .quick-btn{display:flex;flex-direction:column;align-items:center;gap:8px;flex:1}
  .quick-icon{width:60px;height:60px;background:white;border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:24px;box-shadow:0 2px 8px rgba(0,0,0,0.08)}
  .card{background:white;border-radius:16px;padding:14px;margin-bottom:12px;box-shadow:0 2px 8px rgba(0,0,0,0.06)}
  .field{width:100%;padding:12px 14px;border:1.5px solid #e5e5e5;border-radius:12px;font-size:14px;font-family:'Poppins',sans-serif;outline:none;background:white;margin-bottom:10px;color:#1a1a1a}
  .field:focus{border-color:#1a6b1a}
  .green-btn{width:100%;padding:13px;background:linear-gradient(135deg,#1a6b1a,#2d9e2d);color:white;border:none;border-radius:12px;font-weight:700;font-size:14px;cursor:pointer;font-family:'Poppins',sans-serif}
  .line-btn{padding:8px 14px;background:white;color:#1a6b1a;border:1.5px solid #1a6b1a;border-radius:10px;font-weight:600;font-size:12px;cursor:pointer;font-family:'Poppins',sans-serif}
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

function Sheet({ title, onBack, children }) {
  return (
    <div>
      <div style={{ background: 'white', padding: '16px 20px', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', gap: '12px', position: 'sticky', top: 0, zIndex: 100 }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer' }}>←</button>
        <div style={{ fontSize: '16px', fontWeight: '700', color: '#1a1a1a' }}>{title}</div>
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
    if (info.name.trim().length < 2) return setMsg('Naam likho')
    if (phone.length !== 10) return setMsg('10 number ka phone number likho')
    if (info.address.trim().length < 10) return setMsg('Poora address likho')
    localStorage.setItem('deliveryInfo', JSON.stringify({ name: info.name.trim(), phone, address: info.address.trim() }))
    setInfo({ name: info.name.trim(), phone, address: info.address.trim() })
    setMsg('✅ Address save ho gaya')
  }

  const deleteInfo = () => {
    localStorage.removeItem('deliveryInfo')
    setInfo({ name: '', phone: '', address: '' })
    setMsg('Address hata diya')
  }

  const openView = (v) => { setMsg(''); setView(v) }
  const back = () => setView(null)

  const waLink = SHOP_PHONE ? `https://wa.me/${SHOP_PHONE}?text=${encodeURIComponent('Namaste, mujhe OMYangmart ke bare ma madad chahiye')}` : ''

  let content
  if (view === 'orders') {
    content = (
      <Sheet title="Mere Orders 📦" onBack={back}>
        {orders.length === 0 ? <Empty icon="📦" text="Abhi koi order nahi hai" /> : orders.map(o => (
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
              <span style={{ color: '#1a6b1a' }}>₹{o.total}</span>
            </div>
            <button className="line-btn" style={{ marginTop: '10px' }} onClick={() => reorder(o)}>🔁 Dobara order karo</button>
          </div>
        ))}
        {orders.length > 0 && <div style={{ fontSize: '11px', color: '#888', textAlign: 'center' }}>Ye orders sirf is phone ma dikhte hain.</div>}
      </Sheet>
    )
  } else if (view === 'wishlist') {
    content = (
      <Sheet title="Wishlist / My List ❤️" onBack={back}>
        {wishProducts.length === 0 ? <Empty icon="❤️" text="Home ma product ke 🤍 par tap karke yahan save karo" /> : wishProducts.map(p => (
          <div key={p.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '56px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <img src={p.image} alt={p.name} onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling.style.display = 'block' }} style={{ width: '56px', height: '56px', objectFit: 'contain' }} />
              <div style={{ fontSize: '36px', display: 'none' }}>{p.emoji}</div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '13px', fontWeight: '600' }}>{p.name}</div>
              <div style={{ fontSize: '14px', fontWeight: '700', color: '#1a6b1a' }}>₹{p.price}</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <button className="line-btn" onClick={() => { addToCart(p.id); setMsg('🛒 ' + p.name + ' cart ma add hua') }}>+ Cart</button>
              <button className="line-btn" style={{ color: '#d93025', borderColor: '#d93025' }} onClick={() => removeWish(p.id)}>Hatao</button>
            </div>
          </div>
        ))}
        {msg && <div style={{ textAlign: 'center', fontSize: '12px', color: '#1a6b1a', marginTop: '8px' }}>{msg}</div>}
      </Sheet>
    )
  } else if (view === 'offers') {
    content = (
      <Sheet title="Offers 🏷️" onBack={back}>
        {[
          { icon: '🚚', t: 'FREE Delivery', d: '₹299 ya usse upar ke order par delivery free. Usse kam par ₹20.' },
          { icon: '💰', t: 'MRP se kam daam', d: 'Har product par MRP se kam price. Home ma % off badge dekho.' },
          { icon: '💵', t: 'Cash on Delivery', d: 'Saman aane par payment karo, advance ki zarurat nahi.' },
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
          <div style={{ fontWeight: '700', fontSize: '14px', marginBottom: '8px' }}>Dukaan se baat karo</div>
          {SHOP_PHONE ? (
            <>
              <a href={waLink} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}><button className="green-btn" style={{ marginBottom: '10px' }}>💬 WhatsApp par message karo</button></a>
              <a href={`tel:+${SHOP_PHONE}`} style={{ textDecoration: 'none' }}><button className="line-btn" style={{ width: '100%', padding: '12px' }}>📞 Call karo</button></a>
            </>
          ) : (
            <div style={{ fontSize: '13px', color: '#888' }}>Dukaan ka number abhi set nahi hua hai.</div>
          )}
        </div>
        <div className="card">
          <div style={{ fontWeight: '700', fontSize: '14px', marginBottom: '8px' }}>📖 Order kaise karein</div>
          {['Home par product ke + button se cart ma daalo.', 'Neeche View Cart dabao.', 'Naam, phone aur address bharo.', 'Cash on Delivery chuno aur Place Order dabao.'].map((s, i) => (
            <div key={i} style={{ fontSize: '13px', color: '#444', marginBottom: '6px' }}>{i + 1}. {s}</div>
          ))}
        </div>
      </Sheet>
    )
  } else if (view === 'addresses') {
    content = (
      <Sheet title="Delivery Address 📍" onBack={back}>
        <input className="field" placeholder="Aapka naam" value={info.name} onChange={e => setInfo({ ...info, name: e.target.value })} />
        <input className="field" placeholder="Phone number (10 digit)" inputMode="numeric" maxLength={10} value={info.phone} onChange={e => setInfo({ ...info, phone: e.target.value.replace(/\D/g, '') })} />
        <textarea className="field" rows={3} placeholder="Poora address (ghar no., gali, area, landmark)" value={info.address} onChange={e => setInfo({ ...info, address: e.target.value })} />
        <button className="green-btn" onClick={saveInfo}>Save Karo</button>
        {info.address && <button className="line-btn" style={{ width: '100%', padding: '12px', marginTop: '10px', color: '#d93025', borderColor: '#d93025' }} onClick={deleteInfo}>Address Hatao</button>}
        {msg && <div style={{ textAlign: 'center', fontSize: '13px', color: msg.startsWith('✅') ? '#1a6b1a' : '#d93025', marginTop: '12px' }}>{msg}</div>}
      </Sheet>
    )
  }

  const menu = (title, rows) => (
    <>
      <div style={{ margin: '16px 0 4px 16px', fontSize: '12px', color: '#888', fontWeight: '600', letterSpacing: '1px' }}>{title}</div>
      <div style={{ background: 'white' }}>
        {rows.map(item => (
          <div key={item.label} className="menu-item" onClick={item.onClick} style={{ cursor: item.onClick ? 'pointer' : 'default' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div className="icon-box" style={{ background: '#f0f8f0' }}>{item.icon}</div>
              <div>
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#1a1a1a' }}>{item.label}</div>
                <div style={{ fontSize: '12px', color: '#888' }}>{item.sub}</div>
              </div>
            </div>
            {item.onClick && <span style={{ color: '#256fef', fontSize: '18px' }}>›</span>}
          </div>
        ))}
      </div>
    </>
  )

  const main = (
    <>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg,#1a6b1a,#2d9e2d)', padding: '40px 20px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
          <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px' }}>👤</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '18px', fontWeight: '700', color: 'white' }}>Mera Account</div>
            {user ? (
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.85)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</div>
            ) : (
              <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', cursor: 'pointer' }} onClick={() => navigate('/login')}>Login / Register karo →</div>
            )}
          </div>
          {user && <button onClick={() => signOut(auth)} style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '14px', fontSize: '12px', cursor: 'pointer', fontFamily: 'Poppins,sans-serif' }}>Logout</button>}
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          {[
            { icon: '📦', label: 'Orders', v: 'orders' },
            { icon: '❤️', label: 'Wishlist', v: 'wishlist' },
            { icon: '%', label: 'Offers', v: 'offers' },
            { icon: '❓', label: 'Help', v: 'help' },
          ].map(item => (
            <div key={item.label} className="quick-btn" style={{ cursor: 'pointer' }} onClick={() => openView(item.v)}>
              <div className="quick-icon">{item.icon}</div>
              <div style={{ fontSize: '11px', color: 'white', fontWeight: '500' }}>{item.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Savings Banner */}
      <div style={{ margin: '12px 16px', background: 'linear-gradient(135deg,#d4a017,#ffd700)', borderRadius: '16px', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: '16px', fontWeight: '800', color: '#1a3a1a' }}>💰 FAYDA METER</div>
          <div style={{ fontSize: '12px', color: '#1a3a1a', opacity: 0.8 }}>Aapki lifetime savings</div>
        </div>
        <div style={{ background: 'rgba(0,0,0,0.15)', borderRadius: '12px', padding: '8px 16px' }}>
          <div style={{ fontSize: '22px', fontWeight: '800', color: '#1a3a1a' }}>₹{savings}</div>
        </div>
      </div>

      {menu('ACCOUNT', [
        { icon: '📋', label: 'My List', sub: wish.length + ' saved items', onClick: () => openView('wishlist') },
        { icon: '📍', label: 'Delivery Address', sub: info.address ? 'Address saved' : '0 saved addresses', onClick: () => openView('addresses') },
      ])}

      {menu('PAYMENT MODES', [
        { icon: '🚚', label: 'Cash on Delivery', sub: 'Pay when delivered (available)' },
        { icon: '📱', label: 'UPI / Card / Wallet', sub: 'Jaldi aa raha hai' },
      ])}

      {menu('HELP & SUPPORT', [
        { icon: '📖', label: 'Guide', sub: 'How to use OMYangmart', onClick: () => openView('help') },
        { icon: '💬', label: 'Customer Support', sub: 'WhatsApp / Call', onClick: () => openView('help') },
      ])}
    </>
  )

  return (
    <div style={{ background: '#f5f5f5', minHeight: '100vh', fontFamily: 'Poppins,sans-serif', paddingBottom: '80px' }}>
      <style>{styles}</style>

      {view ? content : main}

      {/* Bottom Nav */}
      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: 'white', borderTop: '1px solid #f0f0f0', display: 'flex', padding: '8px 0', zIndex: 150 }}>
        {[
          { icon: '🏠', label: 'Home', path: '/' },
          { icon: '🔍', label: 'Search', path: '/' },
          { icon: '🛒', label: 'Cart', path: '/cart' },
          { icon: '👤', label: 'Profile', path: '/profile', active: true },
        ].map(item => (
          <div key={item.label} onClick={() => { if (item.label === 'Profile') { setView(null) } else { navigate(item.path) } }} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', cursor: 'pointer', padding: '4px 0' }}>
            <span style={{ fontSize: '20px' }}>{item.icon}</span>
            <span style={{ fontSize: '10px', color: item.active ? '#1a6b1a' : '#888', fontWeight: item.active ? '600' : '400' }}>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
            }
