import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { products } from '../data/products'

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap');
  *{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent}
  body{font-family:'Poppins',sans-serif;background:#fff8ea}
  .hdr{background:linear-gradient(135deg,#ff6a00,#ff9a1f);padding:16px 18px;display:flex;align-items:center;gap:14px;border-radius:0 0 26px 26px;box-shadow:0 4px 14px rgba(255,106,0,0.3);position:sticky;top:0;z-index:100}
  .box{background:white;border-radius:16px;box-shadow:0 2px 10px rgba(0,0,0,0.08)}
  .ship{margin:14px 12px 10px;padding:12px 14px;background:#fff1d6;display:flex;align-items:center;gap:10px}
  .bar{height:9px;background:#e9e2d3;border-radius:5px;overflow:hidden;margin-top:8px}
  .bar i{display:block;height:100%;background:linear-gradient(90deg,#ff6a00,#ff9a1f);border-radius:5px;transition:width .3s}
  .item{margin:0 12px 10px;padding:10px 12px;display:flex;align-items:center;gap:12px}
  .thumb{width:64px;height:64px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
  .thumb img{width:64px;height:64px;object-fit:contain}
  .stepper{display:flex;align-items:center;background:linear-gradient(135deg,#ff6a00,#ff9a1f);border-radius:20px;padding:3px}
  .stepper button{background:none;border:none;color:white;width:30px;height:30px;font-size:20px;font-weight:700;cursor:pointer}
  .stepper span{background:white;min-width:30px;height:28px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;border-radius:6px}
  .sec-h{display:flex;align-items:center;gap:8px;margin:18px 14px 8px;font-weight:800;font-size:15px;color:#1a1a1a}
  .sec-h i{width:4px;height:18px;background:#d32f2f;border-radius:2px;display:block}
  .inp{margin:0 12px 10px;background:white;border:1.5px solid #e6e0d4;border-radius:14px;display:flex;align-items:flex-start;overflow:hidden}
  .inp:focus-within{border-color:#ff7a00}
  .inp .ico{width:46px;align-self:stretch;background:#fbf7ef;display:flex;align-items:center;justify-content:center;flex-shrink:0;border-right:1px solid #eee6d6}
  .inp input,.inp textarea{flex:1;border:none;outline:none;padding:13px 12px;font-size:14px;font-family:'Poppins',sans-serif;background:transparent;color:#1a1a1a;resize:none}
  .pay{margin:0 12px 10px;padding:13px 14px;display:flex;align-items:center;gap:12px;border:2px solid transparent;cursor:pointer}
  .pay.sel{border-color:#ff7a00;background:#fff3e0}
  .pay.off{opacity:.6;cursor:not-allowed}
  .radio{width:24px;height:24px;border-radius:50%;border:2px solid #cfcfcf;display:flex;align-items:center;justify-content:center;flex-shrink:0;color:white;font-size:13px;font-weight:800}
  .pay.sel .radio{background:#ff7a00;border-color:#ff7a00}
  .place{margin:6px 12px 0;width:calc(100% - 24px);padding:16px;background:linear-gradient(135deg,#ff6a00,#ff9a1f);color:white;border:none;border-radius:18px;font-weight:800;font-size:17px;cursor:pointer;font-family:'Poppins',sans-serif;box-shadow:0 4px 16px rgba(255,106,0,0.4)}
  .bottom-nav{position:fixed;bottom:0;left:0;right:0;background:white;border-radius:20px 20px 0 0;box-shadow:0 -3px 14px rgba(0,0,0,0.12);display:flex;padding:8px 0 10px;z-index:150}
  .nav-item{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;padding:2px 0}
`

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

const Red = ({ children }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d32f2f" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
)

const read = (key, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(key))
    return v ?? fallback
  } catch {
    return fallback
  }
}

const round2 = (n) => Math.round(n * 100) / 100

export default function Cart() {
  const [cart, setCart] = useState(() => read('cart', {}))
  const [info, setInfo] = useState(() => read('deliveryInfo', { name: '', phone: '', address: '' }))
  const [error, setError] = useState('')
  const [orderId, setOrderId] = useState('')
  const navigate = useNavigate()

  const items = products.filter(p => cart[p.id] > 0).map(p => ({ ...p, qty: cart[p.id] }))
  const count = items.length

  const updateQty = (id, delta) => {
    setCart(prev => {
      const next = { ...prev, [id]: Math.max(0, (prev[id] || 0) + delta) }
      localStorage.setItem('cart', JSON.stringify(next))
      return next
    })
  }

  const setField = (key, value) => setInfo(prev => ({ ...prev, [key]: value }))

  const subtotal = round2(items.reduce((sum, i) => sum + i.price * i.qty, 0))
  const delivery = subtotal >= 299 ? 0 : 20
  const total = round2(subtotal + delivery)
  const pct = Math.min(100, (subtotal / 299) * 100)

  const placeOrder = () => {
    const name = info.name.trim()
    const phone = info.phone.replace(/\D/g, '')
    const address = info.address.trim()

    if (name.length < 2) return setError('Please enter your name')
    if (phone.length !== 10) return setError('Please enter a valid 10-digit phone number')
    if (address.length < 10) return setError('Please enter your full address (house no., street, area)')
    setError('')

    const id = 'OM' + Date.now().toString().slice(-6)
    const order = {
      orderId: id,
      name,
      phone,
      address,
      payment: 'cod',
      items: items.map(i => ({ id: i.id, name: i.name, price: i.price, qty: i.qty })),
      subtotal,
      delivery,
      total,
      status: 'Pending',
      createdAt: Date.now(),
    }

    try {
      const old = JSON.parse(localStorage.getItem('orders')) || []
      localStorage.setItem('orders', JSON.stringify([order, ...old]))
    } catch {}

    localStorage.setItem('deliveryInfo', JSON.stringify({ name, phone, address }))
    localStorage.removeItem('cart')
    setCart({})
    setOrderId(id)
  }

  if (orderId) return (
    <div style={{ background: '#fff8ea', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px', fontFamily: 'Poppins,sans-serif' }}>
      <style>{styles}</style>
      <div style={{ fontSize: '80px', marginBottom: '16px' }}>🎉</div>
      <div style={{ fontSize: '26px', fontWeight: '800', color: '#e65100', marginBottom: '8px' }}>Order Placed!</div>
      <div style={{ fontSize: '14px', color: '#777', marginBottom: '8px', textAlign: 'center' }}>Your order has been confirmed.</div>
                      <div style={{ fontSize: '14px', fontWeight: '700', color: '#1a1a1a', lineHeight: 1.25 }}>{item.name.replace(/\s*\(.*\)$/, '')}</div>
      <div style={{ fontSize: '13px', color: '#256fef', marginBottom: '32px' }}>⏱ Delivery in 10–15 minutes</div>
      <button onClick={() => navigate('/')} style={{ background: 'linear-gradient(135deg,#ff6a00,#ff9a1f)', color: 'white', border: 'none', padding: '14px 40px', borderRadius: '30px', fontWeight: '700', fontSize: '16px', cursor: 'pointer', fontFamily: 'Poppins,sans-serif' }}>
        Back to Home
      </button>
    </div>
  )

  const navItems = [
    { label: 'Home', onClick: () => navigate('/') },
    { label: 'Search', onClick: () => navigate('/') },
    { label: 'Cart', active: true, onClick: () => {} },
    { label: 'Wishlist', onClick: () => navigate('/profile') },
    { label: 'Profile', onClick: () => navigate('/profile') },
  ]

  return (
    <div style={{ background: '#fff8ea', minHeight: '100vh', fontFamily: 'Poppins,sans-serif', paddingBottom: '110px' }}>
      <style>{styles}</style>

      <div className="hdr">
        <button onClick={() => navigate('/')} style={{ background: 'none', border: 'none', fontSize: '26px', color: 'white', cursor: 'pointer' }}>←</button>
        <div>
          <div style={{ fontSize: '19px', fontWeight: '800', color: 'white', lineHeight: 1.1 }}>My Cart</div>
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.9)' }}>{count} {count === 1 ? 'item' : 'items'}</div>
        </div>
      </div>

      {count === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: '64px', marginBottom: '12px' }}>🛍️</div>
          <div style={{ fontSize: '18px', fontWeight: '700', marginBottom: '6px' }}>Your cart is empty</div>
          <div style={{ fontSize: '13px', color: '#888' }}>Add some fresh groceries to get started.</div>
          <button onClick={() => navigate('/')} style={{ background: 'linear-gradient(135deg,#ff6a00,#ff9a1f)', color: 'white', border: 'none', padding: '12px 30px', borderRadius: '25px', fontWeight: '700', cursor: 'pointer', fontFamily: 'Poppins,sans-serif', marginTop: '16px' }}>Start Shopping</button>
        </div>
      ) : (
        <>
          {/* Free delivery progress */}
          <div className="box ship">
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#333' }}>
                {delivery === 0 ? <>🎉 You get <b style={{ color: '#d32f2f' }}>FREE delivery</b> on this order!</> : <>Add ₹{round2(299 - subtotal)} more to get <b style={{ color: '#d32f2f' }}>FREE delivery</b></>}
              </div>
              <div className="bar"><i style={{ width: pct + '%' }} /></div>
            </div>
            <div style={{ fontSize: '34px' }}>🛵</div>
          </div>

          {/* Items */}
          {items.map(item => (
            <div key={item.id} className="box item">
              <div className="thumb">
                <img
                  src={item.image}
                  alt={item.name}
                  onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling.style.display = 'block' }}
                />
                <span style={{ display: 'none', fontSize: '42px' }}>{item.emoji}</span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#1a1a1a', lineHeight: 1.25 }}>{item.name}</div>
                <div style={{ fontSize: '12px', color: '#888' }}>{item.unit}</div>
                <div style={{ fontSize: '16px', fontWeight: '800', color: '#e53935' }}>₹{item.price}</div>
              </div>
              <div className="stepper">
                <button onClick={() => updateQty(item.id, -1)}>−</button>
                <span>{item.qty}</span>
                <button onClick={() => updateQty(item.id, 1)}>+</button>
              </div>
            </div>
          ))}

          {/* Delivery details */}
          <div className="sec-h"><i />Delivery Details</div>
          <div className="inp">
            <div className="ico"><Red><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></Red></div>
            <input placeholder="Your name" value={info.name} onChange={e => setField('name', e.target.value)} />
          </div>
          <div className="inp">
            <div className="ico"><Red><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></Red></div>
            <input placeholder="Phone number (10 digit)" inputMode="numeric" maxLength={10} value={info.phone} onChange={e => setField('phone', e.target.value.replace(/\D/g, ''))} />
          </div>
          <div className="inp">
            <div className="ico"><Red><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></Red></div>
            <textarea rows={3} placeholder="Full address (house no., street, area, landmark)" value={info.address} onChange={e => setField('address', e.target.value)} />
          </div>

          {/* Bill summary */}
          <div className="sec-h"><i />Bill Summary</div>
          <div className="box" style={{ margin: '0 12px', padding: '14px 16px' }}>
            {[
              { label: 'Subtotal', value: `₹${subtotal}` },
              { label: 'Delivery', value: delivery === 0 ? 'FREE' : `₹${delivery}` },
            ].map(row => (
              <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px', color: '#444' }}>
                <span>{row.label}</span>
                <span style={{ fontWeight: '600', color: row.value === 'FREE' ? '#2e7d32' : '#1a1a1a' }}>{row.value}</span>
              </div>
            ))}
            <div style={{ borderTop: '1px solid #eee', paddingTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: '800', fontSize: '17px' }}>Total</span>
              <span style={{ fontWeight: '800', fontSize: '20px', color: '#e53935' }}>₹{total}</span>
            </div>
          </div>

          {/* Payment */}
          <div className="sec-h"><i />Payment Method</div>
          <div className="box pay sel">
            <div className="radio">✓</div>
            <div style={{ flex: 1, fontSize: '13px' }}><b>Cash on Delivery</b> – Pay when your order arrives</div>
          </div>
          <div className="box pay off">
            <div className="radio" />
            <div style={{ flex: 1, fontSize: '13px' }}><b>UPI / Card / Wallet</b> – Coming soon</div>
            <span style={{ fontSize: '10px', background: '#eee', color: '#666', padding: '3px 8px', borderRadius: '10px', fontWeight: '600' }}>Coming soon</span>
          </div>

          {error && <div style={{ background: '#fff0f0', color: '#d93025', padding: '10px 14px', borderRadius: '10px', fontSize: '13px', fontWeight: '500', margin: '6px 12px 12px' }}>⚠️ {error}</div>}

          <button className="place" onClick={placeOrder}>🛵 Place Order – ₹{total}</button>
        </>
      )}

      <div className="bottom-nav">
        {navItems.map(item => (
          <div key={item.label} className="nav-item" onClick={item.onClick}>
            <NavIcon label={item.label} active={item.active} />
            <span style={{ fontSize: '10px', color: item.active ? '#e65100' : '#666', fontWeight: item.active ? '700' : '500' }}>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
          }
