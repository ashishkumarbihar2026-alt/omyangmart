import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { auth } from '../firebase'
import { onAuthStateChanged } from 'firebase/auth'
import { products, categories } from '../data/products'

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap');
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:'Poppins',sans-serif;background:#f8f8f8}
  .header{background:white;padding:12px 16px;position:sticky;top:0;z-index:100;box-shadow:0 2px 8px rgba(0,0,0,0.08)}
  .search-box{display:flex;align-items:center;background:#f0f0f0;border-radius:12px;padding:10px 14px;gap:8px}
  .search-input{border:none;background:transparent;font-size:14px;font-family:'Poppins',sans-serif;outline:none;width:100%;color:#333}
  .filter-bar{display:flex;gap:8px;padding:10px 16px;overflow-x:auto;background:white;border-bottom:1px solid #f0f0f0}
  .filter-btn{border:1px solid #ddd;background:white;padding:6px 14px;border-radius:20px;font-size:12px;font-family:'Poppins',sans-serif;white-space:nowrap;color:#333;cursor:pointer}
  .filter-btn.active{background:#256fef;border-color:#256fef;color:white}
  .product-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:1px;background:#f0f0f0}
  .product-card{background:white;padding:12px;position:relative;cursor:pointer}
  .discount-badge{position:absolute;top:8px;left:8px;background:#256fef;color:white;font-size:9px;font-weight:700;padding:2px 6px;border-radius:4px}
  .add-btn{position:absolute;bottom:12px;right:8px;background:white;border:1.5px solid #256fef;color:#256fef;width:28px;height:28px;border-radius:8px;font-size:18px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center}
  .added-btn{position:absolute;bottom:12px;right:8px;background:#256fef;border:none;color:white;border-radius:8px;font-size:11px;font-weight:700;cursor:pointer;display:flex;align-items:center;padding:3px 6px;gap:3px}
  .cart-bar{position:fixed;bottom:56px;left:0;right:0;background:#256fef;padding:12px 20px;display:flex;justify-content:space-between;align-items:center;z-index:99}
  .view-cart-btn{background:white;color:#256fef;border:none;padding:8px 16px;border-radius:8px;font-weight:700;font-size:13px;cursor:pointer;font-family:'Poppins',sans-serif}
  .bottom-nav{position:fixed;bottom:0;left:0;right:0;background:white;border-top:1px solid #f0f0f0;display:flex;padding:8px 0;z-index:100}
  .nav-item{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;padding:4px 0}
`

const loadCart = () => {
  try {
    return JSON.parse(localStorage.getItem('cart')) || {}
  } catch {
    return {}
  }
}

export default function Home() {
  const [cart, setCart] = useState(loadCart)
    const [wish, setWish] = useState(() => { try { return JSON.parse(localStorage.getItem('wishlist')) || [] } catch { return [] } })
  useEffect(() => { localStorage.setItem('wishlist', JSON.stringify(wish)) }, [wish])
  const toggleWish = (id) => setWish(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [user, setUser] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u))
    return unsub
  }, [])

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) &&
    (category === 'All' || p.cat === category)
  )
  const totalItems = Object.values(cart).reduce((a, b) => a + b, 0)
  const totalPrice = Math.round(products.reduce((sum, p) => sum + (cart[p.id] || 0) * p.price, 0) * 100) / 100

  const addItem = (id) => setCart(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }))
  const removeItem = (id) => setCart(prev => ({ ...prev, [id]: Math.max((prev[id] || 0) - 1, 0) }))

  const onNavClick = (item) => {
    if (item.label === 'Search') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      document.getElementById('search-input')?.focus()
    } else if (item.label === 'Home') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      navigate(item.path)
    }
  }

  return (
    <div style={{ background: '#f8f8f8', minHeight: '100vh', fontFamily: 'Poppins,sans-serif', paddingBottom: '120px' }}>
      <style>{styles}</style>

      <div className="header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <div>
            <div style={{ fontSize: '16px', fontWeight: '800', color: '#1a1a1a' }}>🛒 OMYangmart</div>
            <div style={{ fontSize: '11px', color: '#256fef', fontWeight: '500' }}>📍 Aapke Ghar Tak • 10 min</div>
          </div>
          {user ? (
            <div onClick={() => navigate('/profile')} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#f0f8f0', border: '1px solid #1a6b1a', padding: '6px 12px', borderRadius: '20px', cursor: 'pointer' }}>
              <span style={{ fontSize: '14px' }}>👤</span>
              <span style={{ fontSize: '12px', fontWeight: '600', color: '#1a6b1a', maxWidth: '80px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email ? user.email.split('@')[0] : 'Profile'}</span>
            </div>
          ) : (
            <button onClick={() => navigate('/login')} style={{ background: '#f0f8f0', border: '1px solid #1a6b1a', color: '#1a6b1a', padding: '6px 14px', borderRadius: '20px', fontWeight: '600', fontSize: '12px', cursor: 'pointer', fontFamily: 'Poppins,sans-serif' }}>
              Login
            </button>
          )}
        </div>
        <div className="search-box">
          <span style={{ fontSize: '16px', color: '#888' }}>🔍</span>
          <input id="search-input" className="search-input" placeholder="Grocery, vegetables dhundo..." value={search} onChange={e => setSearch(e.target.value)} />
          {search && <span style={{ fontSize: '16px', cursor: 'pointer', color: '#888' }} onClick={() => setSearch('')}>✕</span>}
        </div>
      </div>

      <div className="filter-bar">
        {categories.map(c => (
          <button
            key={c}
            className={'filter-btn' + (category === c ? ' active' : '')}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <div style={{ padding: '12px 16px 8px', fontSize: '15px', fontWeight: '700', color: '#1a1a1a', background: 'white', borderBottom: '1px solid #f0f0f0' }}>
        🥦 {category === 'All' ? 'Fresh Vegetables & Grocery' : category} ({filtered.length})
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px 20px', background: 'white', color: '#888', fontSize: '14px' }}>
          Koi product nahi mila 😕
        </div>
      )}

      <div className="product-grid">
        {filtered.map(p => (
          <div key={p.id} className="product-card">
            {p.off > 0 && <span className="discount-badge">{p.off}% off</span>}
                        <span onClick={(e) => { e.stopPropagation(); toggleWish(p.id) }} style={{ position: 'absolute', top: '6px', right: '8px', fontSize: '16px', cursor: 'pointer' }}>{wish.includes(p.id) ? '❤️' : '🤍'}</span>
            <img
              src={p.image}
              alt={p.name}
              loading="lazy"
              onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling.style.display = 'block' }}
              style={{ width: '100%', height: '90px', objectFit: 'contain', margin: '20px 0 6px', display: 'block' }}
            />
            <div style={{ fontSize: '48px', textAlign: 'center', margin: '24px 0 6px', display: 'none' }}>{p.emoji}</div>
            <div style={{ fontSize: '10px', color: '#888', marginBottom: '2px' }}>{p.unit}</div>
            <div style={{ fontSize: '12px', fontWeight: '600', color: '#1a1a1a', marginBottom: '4px', lineHeight: '1.3' }}>{p.name}</div>
            <div style={{ fontSize: '13px', fontWeight: '700', color: '#1a1a1a' }}>₹{p.price}</div>
            <div style={{ fontSize: '10px', color: '#999', textDecoration: p.mrp > p.price ? 'line-through' : 'none', marginBottom: '28px', minHeight: '13px' }}>{p.mrp > p.price ? `₹${p.mrp}` : ''}</div>
            {cart[p.id] > 0 ? (
              <div className="added-btn">
                <span onClick={() => removeItem(p.id)}>−</span>
                <span>{cart[p.id]}</span>
                <span onClick={() => addItem(p.id)}>+</span>
              </div>
            ) : (
              <button className="add-btn" onClick={() => addItem(p.id)}>+</button>
            )}
          </div>
        ))}
      </div>

      {totalItems > 0 && (
        <div className="cart-bar">
          <div>
            <div style={{ color: 'white', fontWeight: '700', fontSize: '14px' }}>{totalItems} items • ₹{totalPrice}</div>
            <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '11px' }}>Extra charges may apply</div>
          </div>
          <button className="view-cart-btn" onClick={() => navigate('/cart')}>View Cart →</button>
        </div>
      )}

      <div className="bottom-nav">
        {[
          { icon: '🏠', label: 'Home', path: '/', active: true },
          { icon: '🔍', label: 'Search', path: '/' },
          { icon: '🛒', label: 'Cart', path: '/cart' },
          { icon: '👤', label: 'Profile', path: '/profile' },
        ].map(item => (
          <div key={item.label} className="nav-item" onClick={() => onNavClick(item)}>
            <span style={{ fontSize: '20px' }}>{item.icon}</span>
            <span style={{ fontSize: '10px', color: item.active ? '#1a6b1a' : '#888', fontWeight: item.active ? '600' : '400' }}>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
