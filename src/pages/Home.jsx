import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { auth } from '../firebase'
import { onAuthStateChanged } from 'firebase/auth'
import { products, categories } from '../data/products'

const BEST = [1, 2, 3, 33, 37, 38, 45, 46, 172, 175]

const CAT_EMOJI = {
  All: '🛒', Sabzi: '🥬', Fruits: '🍎', 'Dairy & Bread': '🥛', 'Atta & Dal': '🌾',
  Masale: '🌶️', Snacks: '🍿', Biscuits: '🍪', Drinks: '🥤', 'Dry Fruits': '🥜',
  'Baby Food': '🍼', Breakfast: '🥣', Health: '🍯', 'Tel & Sauces': '🍶', Tel: '🛢️', 'Ghar Saaf': '🧼',
}

const maxOff = Math.max(...products.map(p => p.off))
const ICONS = {
  Home: <><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /><path d="M10 20v-6h4v6" /></>,
  Search: <><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></>,
  Cart: <><circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" /><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 7H6" /></>,
  Wishlist: <path d="M12 21s-7.5-4.6-9.5-9.2C1.3 8.6 3 5 6.5 5c2 0 3.5 1 5.5 3 2-2 3.5-3 5.5-3C21 5 22.7 8.6 21.5 11.8 19.5 16.4 12 21 12 21z" />,
  Profile: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></>,
}

function NavIcon({ label, active }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill={active ? '#ffe2c2' : 'none'} stroke={active ? '#e65100' : '#666'} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      {ICONS[label]}
    </svg>
  )
}
function Pic({ file, emoji, size = 28 }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', height: size, minWidth: size }}>
      <img
        src={`/images/${file}`}
        alt=""
        onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling.style.display = 'inline' }}
        style={{ width: size, height: size, objectFit: 'contain' }}
      />
      <span style={{ display: 'none', fontSize: size - 6 }}>{emoji}</span>
    </span>
  )
}
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')

function ChipIcon({ file, emoji }) {
  return (
    <span className="chip-ic">
      <img
        src={`/images/${file}`}
        alt=""
        onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling.style.display = 'inline' }}
        style={{ width: '34px', height: '34px', objectFit: 'contain' }}
      />
      <span style={{ display: 'none' }}>{emoji}</span>
    </span>
  )
}

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap');
  *{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent}
  body{font-family:'Poppins',sans-serif;background:#fff8ea}
  ::-webkit-scrollbar{display:none}
  .top{background:linear-gradient(135deg,#ff6a00,#ff9a1f);padding:12px 14px 14px;position:sticky;top:0;z-index:100;border-radius:0 0 22px 22px;box-shadow:0 4px 14px rgba(255,106,0,0.35)}
  .top-row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
  .cart-ic{position:relative;cursor:pointer;width:44px;height:44px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,0.2);border-radius:50%}
  .hide{display:none}
  .badge{position:absolute;top:-4px;right:-4px;background:#e53935;color:white;font-size:10px;font-weight:700;min-width:18px;height:18px;border-radius:9px;display:flex;align-items:center;justify-content:center;padding:0 4px;border:1.5px solid white}
  .brand{flex:1;text-align:center}
  .brand-name{font-size:22px;font-weight:800;color:white;line-height:1.1}
  .brand-name span{color:#ffe14d}
  .brand-tag{font-size:10px;font-style:italic;color:white;font-weight:500}
  .user-pill{display:flex;align-items:center;gap:5px;background:rgba(0,0,0,0.18);color:white;padding:6px 10px;border-radius:20px;font-size:11px;font-weight:600;cursor:pointer;max-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border:none;font-family:'Poppins',sans-serif}
    .sbox-wrap{position:relative}
  .search-box{display:flex;align-items:center;background:white;border-radius:28px;padding:11px 16px;gap:10px;box-shadow:0 2px 10px rgba(0,0,0,0.18)}
  .search-box.open{border-radius:24px 24px 0 0;box-shadow:0 4px 14px rgba(0,0,0,0.25)}
  .clear{color:#777;font-size:16px;cursor:pointer;padding:0 2px}
  .divider{width:1px;height:22px;background:#ddd}
  .sugg{position:absolute;left:0;right:0;top:100%;background:white;border-radius:0 0 24px 24px;box-shadow:0 8px 16px rgba(0,0,0,0.25);overflow:hidden;z-index:200;border-top:1px solid #eee}
  .sugg-h{font-size:11px;color:#888;padding:8px 18px 2px;font-weight:600}
  .sugg-row{display:flex;align-items:center;gap:12px;padding:11px 18px;font-size:14px;color:#222;cursor:pointer}
  .sugg-row:active{background:#f5f5f5}
  .search-input{border:none;background:transparent;font-size:14px;font-family:'Poppins',sans-serif;outline:none;width:100%;color:#333}
  .mic{font-size:20px;cursor:pointer;border:none;background:none}
  .mic.on{animation:pulse 1s infinite}
  @keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.25)}}
  .cat-row{display:flex;gap:12px;overflow-x:auto;padding:14px 14px 6px}
  .cat{flex:0 0 auto;width:66px;text-align:center;cursor:pointer}
  .cat-circle{width:62px;height:62px;border-radius:50%;background:white;border:3px solid #ffe2a8;display:flex;align-items:center;justify-content:center;font-size:28px;margin:0 auto 5px;box-shadow:0 2px 6px rgba(0,0,0,0.08);overflow:hidden}
  .cat.active .cat-circle{border-color:#ff7a00;box-shadow:0 0 0 3px #ffd9a8}
  .cat-label{font-size:10px;font-weight:600;color:#333;line-height:1.15}
  .banner{margin:8px 12px;border-radius:18px;background:url('/images/banner.jpg') left center/cover no-repeat,linear-gradient(120deg,#2e7d32,#7cb342 55%,#ffd54f);padding:16px 14px;display:flex;justify-content:space-between;align-items:center;position:relative;overflow:hidden;min-height:150px}
  .banner-emoji{position:absolute;left:6px;bottom:2px;font-size:44px;opacity:0.95;letter-spacing:-6px}
  .banner-text{margin-left:0;flex:1;z-index:1;align-self:flex-end}
  .banner-title{font-size:19px;font-weight:800;color:#1b5e20;line-height:1.15;text-shadow:0 1px 0 rgba(255,255,255,0.4)}
  .banner-title span{color:#d32f2f}
  .banner-sub{font-size:10px;font-weight:600;color:#33691e;margin-top:4px}
  .burst{width:84px;height:84px;border-radius:50%;background:#e53935;color:white;display:flex;flex-direction:column;align-items:center;justify-content:center;border:3px dashed #ffe14d;z-index:1;flex-shrink:0;line-height:1}
  .burst small{font-size:9px;font-weight:600}
  .burst b{font-size:24px;font-weight:800;color:#ffe14d}
  .burst i{font-size:12px;font-style:normal;font-weight:800}
  .shop-now{background:#e53935;color:white;border:2px solid white;padding:8px 16px;border-radius:18px;font-size:12px;font-weight:700;cursor:pointer;font-family:'Poppins',sans-serif;box-shadow:0 2px 8px rgba(0,0,0,0.3)}
  .chips{display:flex;gap:8px;overflow-x:auto;padding:6px 12px 10px}
  .chip{flex:0 0 auto;display:flex;align-items:center;gap:6px;background:white;border-radius:14px;padding:8px 12px;font-size:11px;font-weight:600;color:#333;line-height:1.15;box-shadow:0 2px 6px rgba(0,0,0,0.08);cursor:pointer;border:2px solid transparent}
  .chip.active{border-color:#ff7a00;background:#fff1de}
  .chip-ic{font-size:22px}
  .sec{margin:4px 12px 8px;display:flex;align-items:center;justify-content:space-between}
  .sec-title{background:linear-gradient(90deg,#ff6a00,#ff9a1f);color:white;font-weight:800;font-size:14px;padding:8px 18px 8px 12px;border-radius:12px 22px 22px 12px}
  .see-all{background:#ff7a00;color:white;border:none;padding:7px 14px;border-radius:16px;font-size:12px;font-weight:700;cursor:pointer;font-family:'Poppins',sans-serif}
  .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:0 10px}
  .card{background:white;border-radius:14px;padding:8px;position:relative;box-shadow:0 2px 8px rgba(0,0,0,0.08);display:flex;flex-direction:column}
  .off{position:absolute;top:6px;left:6px;background:#e53935;color:white;font-size:9px;font-weight:700;padding:2px 6px;border-radius:6px;z-index:1}
  .heart{position:absolute;top:5px;right:6px;font-size:16px;cursor:pointer;z-index:1}
  .img-wrap{height:86px;display:flex;align-items:center;justify-content:center;margin:16px 0 4px}
  .img-wrap img{width:100%;height:86px;object-fit:contain}
  .emoji{font-size:46px;text-align:center}
  .unit{font-size:10px;color:#888}
  .name{font-size:11.5px;font-weight:600;color:#1a1a1a;line-height:1.25;min-height:30px;margin-bottom:3px}
  .price-row{display:flex;align-items:baseline;gap:5px;margin-bottom:6px;flex-wrap:wrap}
  .price{font-size:15px;font-weight:800;color:#e53935}
  .mrp{font-size:10px;color:#999;text-decoration:line-through}
  .add{background:linear-gradient(135deg,#ff6a00,#ff9a1f);color:white;border:none;border-radius:10px;padding:7px 2px;font-size:10px;font-weight:700;cursor:pointer;font-family:'Poppins',sans-serif;margin-top:auto;white-space:nowrap}
  .stepper{display:flex;align-items:center;justify-content:space-between;background:#fff1de;border:1.5px solid #ff7a00;border-radius:10px;margin-top:auto;overflow:hidden}
  .stepper button{background:#ff7a00;color:white;border:none;width:30px;height:28px;font-size:16px;font-weight:700;cursor:pointer}
  .stepper span{font-size:13px;font-weight:700;color:#e65100}
  .empty{text-align:center;padding:40px 20px;color:#888;font-size:14px}
  .trust{display:flex;gap:8px;padding:14px 10px 0}
  .trust div{flex:1;border-radius:14px;padding:10px 6px;text-align:center;color:white;font-size:11px;font-weight:700;line-height:1.2}
  .cart-bar{position:fixed;bottom:66px;left:10px;right:10px;background:#e65100;padding:10px 16px;display:flex;justify-content:space-between;align-items:center;z-index:99;border-radius:14px;box-shadow:0 4px 14px rgba(0,0,0,0.25)}
  .view-cart-btn{background:white;color:#e65100;border:none;padding:8px 14px;border-radius:10px;font-weight:700;font-size:13px;cursor:pointer;font-family:'Poppins',sans-serif}
  .bottom-nav{position:fixed;bottom:0;left:0;right:0;background:white;border-radius:20px 20px 0 0;box-shadow:0 -3px 14px rgba(0,0,0,0.12);display:flex;padding:8px 0 10px;z-index:100}
  .nav-item{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;padding:2px 0;position:relative}
  .nav-badge{position:absolute;top:-4px;left:56%;background:#e53935;color:white;font-size:9px;font-weight:700;min-width:16px;height:16px;border-radius:8px;display:flex;align-items:center;justify-content:center;padding:0 3px}
`

const readJson = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback
  } catch {
    return fallback
  }
}

export default function Home() {
  const [cart, setCart] = useState(() => readJson('cart', {}))
  const [wish, setWish] = useState(() => readJson('wishlist', []))
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [mode, setMode] = useState('all')
  const [user, setUser] = useState(null)
  const [listening, setListening] = useState(false)
    const [focused, setFocused] = useState(false)
  const [recent, setRecent] = useState(() => readJson('recentSearches', []))
  const navigate = useNavigate()

  useEffect(() => { localStorage.setItem('cart', JSON.stringify(cart)) }, [cart])
  useEffect(() => { localStorage.setItem('wishlist', JSON.stringify(wish)) }, [wish])
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u))
    return unsub
  }, [])

  const filtered = products.filter(p => {
    if (!p.name.toLowerCase().includes(search.toLowerCase())) return false
    if (category !== 'All' && p.cat !== category) return false
    if (mode === 'offers' && p.off < 20) return false
    if (mode === 'best' && !BEST.includes(p.id)) return false
    if (mode === 'wish' && !wish.includes(p.id)) return false
    return true
  })
  const q = search.trim().toLowerCase()
  const suggestions = q
    ? [...new Set(products.filter(p => p.name.toLowerCase().includes(q)).map(p => p.name.replace(/\s*\(.*\)$/, '')))].slice(0, 6)
    : recent
  const showSugg = focused && suggestions.length > 0

  const pickSuggestion = (text) => {
    setSearch(text)
    setCategory('All')
    setMode('all')
    setFocused(false)
    const next = [text, ...recent.filter(r => r !== text)].slice(0, 5)
    setRecent(next)
    localStorage.setItem('recentSearches', JSON.stringify(next))
    document.getElementById('search-input')?.blur()
  }
  const lines = Object.values(cart).filter(q => q > 0).length
  const totalItems = Object.values(cart).reduce((a, b) => a + b, 0)
  const totalPrice = Math.round(products.reduce((sum, p) => sum + (cart[p.id] || 0) * p.price, 0) * 100) / 100

  const addItem = (id) => setCart(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }))
  const removeItem = (id) => setCart(prev => ({ ...prev, [id]: Math.max((prev[id] || 0) - 1, 0) }))
  const toggleWish = (id) => setWish(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])

  const toTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })
  const toProducts = () => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })

  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return
    const rec = new SR()
    rec.lang = 'en-IN'
    rec.onresult = (e) => {
      setSearch(e.results[0][0].transcript)
      setMode('all')
      setCategory('All')
    }
    rec.onend = () => setListening(false)
    rec.onerror = () => setListening(false)
    setListening(true)
    rec.start()
  }

  const pickMode = (m) => {
    setMode(prev => (prev === m ? 'all' : m))
    setTimeout(toProducts, 50)
  }

    const titles = { all: category === 'All' ? 'All Products' : category, offers: 'Daily Offers', best: 'Best Sellers', wish: 'My Wishlist' }

    const navItems = [
    { icon: '🏠', file: 'nav-home.png', label: 'Home', active: mode !== 'wish', onClick: () => { setMode('all'); setCategory('All'); setSearch(''); toTop() } },
    { icon: '🔍', file: 'nav-search.png', label: 'Search', onClick: () => { toTop(); document.getElementById('search-input')?.focus() } },
    { icon: '🛒', file: 'nav-cart.png', label: 'Cart', badge: lines, onClick: () => navigate('/cart') },
    { icon: '❤️', file: 'nav-wishlist.png', label: 'Wishlist', badge: wish.length, active: mode === 'wish', onClick: () => { setMode('wish'); setTimeout(toProducts, 50) } },
    { icon: '👤', file: 'nav-profile.png', label: 'Profile', onClick: () => navigate('/profile') },
  ]

  return (
    <div style={{ background: '#fff8ea', minHeight: '100vh', fontFamily: 'Poppins,sans-serif', paddingBottom: '150px' }}>
      <style>{styles}</style>

            {/* Header */}
      <div className="top">
        <div className="top-row">
          <div className="cart-ic" onClick={() => navigate('/cart')}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" /><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 7H6" />
            </svg>
            {lines > 0 && <span className="badge">{lines}</span>}
          </div>
          <div className="brand">
            <div className="brand-name">OMY<span>angmart</span></div>
            <div className="brand-tag">Shop Smart... Live Better...</div>
          </div>
          {user ? (
            <button className="user-pill" onClick={() => navigate('/profile')}>{user.email ? user.email.split('@')[0] : 'Profile'}</button>
          ) : (
            <button className="user-pill" onClick={() => navigate('/login')}>Login</button>
          )}
        </div>

        <div className="sbox-wrap">
          <div className={'search-box' + (showSugg ? ' open' : '')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#777" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
            <input
              id="search-input"
              className="search-input"
              placeholder="Search for groceries, vegetables..."
              autoComplete="off"
              value={search}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 150)}
              onChange={e => { setSearch(e.target.value); setCategory('All'); setMode('all') }}
              onKeyDown={e => { if (e.key === 'Enter' && search.trim()) pickSuggestion(search.trim()) }}
            />
            {search && <span className="clear" onClick={() => setSearch('')}>✕</span>}
            <span className="divider" />
            <button className={'mic' + (listening ? ' on' : '')} onClick={startVoice}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#e65100" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
            </button>
          </div>
          {showSugg && (
            <div className="sugg">
              {!q && <div className="sugg-h">Recent searches</div>}
              {suggestions.map(s => (
                <div key={s} className="sugg-row" onMouseDown={e => e.preventDefault()} onClick={() => pickSuggestion(s)}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    {q ? <><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></> : <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>}
                  </svg>
                  <span>{s}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
          

      {/* Categories */}
      <div className="cat-row">
        {categories.map(c => (
          <div key={c} className={'cat' + (category === c ? ' active' : '')} onClick={() => { setCategory(c); setMode('all') }}>
                        <div className="cat-circle">
              <img
                src={`/images/cat-${slug(c)}.png`}
                alt={c}
                onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling.style.display = 'block' }}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <span style={{ display: 'none' }}>{CAT_EMOJI[c] || '🛍️'}</span>
            </div>
            <div className="cat-label">{c}</div>
          </div>
        ))}
      </div>

      {/* Banner */}
      <div className="banner">
        <div className="banner-text">
          <button className="shop-now" onClick={toProducts}>Shop Now →</button>
        </div>
        <div className="burst">
          <small>Up to</small>
          <b>{maxOff}%</b>
          <i>OFF</i>
        </div>
      </div>

      {/* Quick chips */}
      <div className="chips">
                <div className={'chip' + (mode === 'offers' ? ' active' : '')} onClick={() => pickMode('offers')}><ChipIcon file="chip-offers.png" emoji="🏷️" />Daily<br />Offers</div>
        <div className={'chip' + (mode === 'best' ? ' active' : '')} onClick={() => pickMode('best')}><ChipIcon file="chip-best.png" emoji="👑" />Best<br />Sellers</div>
        <div className="chip" onClick={() => navigate('/profile')}><ChipIcon file="chip-repeat.png" emoji="🔁" />Repeat<br />Order</div>
      </div>

      {/* Section title */}
      <div className="sec" id="products">
        <div className="sec-title">🔥 {titles[mode]} ({filtered.length})</div>
        {(mode !== 'all' || category !== 'All' || search) && (
          <button className="see-all" onClick={() => { setMode('all'); setCategory('All'); setSearch('') }}>View all →</button>
        )}
      </div>

      {filtered.length === 0 && (
        <div className="empty">
                    {mode === 'wish' ? 'Your wishlist is empty. Tap 🤍 on a product to save it 😊' : 'No products found 😕'}
        </div>
      )}

      {/* Products */}
      <div className="grid">
        {filtered.map(p => (
          <div key={p.id} className="card">
            {p.off > 0 && <span className="off">{p.off}% off</span>}
            <span className="heart" onClick={() => toggleWish(p.id)}>{wish.includes(p.id) ? '❤️' : '🤍'}</span>
            <div className="img-wrap">
              <img
                src={p.image}
                alt={p.name}
                loading="lazy"
                onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling.style.display = 'block' }}
              />
              <div className="emoji" style={{ display: 'none' }}>{p.emoji}</div>
            </div>
            <div className="unit">{p.unit}</div>
            <div className="name">{p.name}</div>
            <div className="price-row">
              <span className="price">₹{p.price}</span>
              {p.mrp > p.price && <span className="mrp">₹{p.mrp}</span>}
            </div>
            {cart[p.id] > 0 ? (
              <div className="stepper">
                <button onClick={() => removeItem(p.id)}>−</button>
                <span>{cart[p.id]}</span>
                <button onClick={() => addItem(p.id)}>+</button>
              </div>
            ) : (
              <button className="add" onClick={() => addItem(p.id)}>🛒 Add to Cart</button>
            )}
          </div>
        ))}
      </div>

      {/* Trust strip */}
          <div className="trust">
        <div style={{ background: 'linear-gradient(135deg,#f9a825,#ffcc02)', color: '#4e342e' }}>
          <div style={{ width: '46px', height: '46px', borderRadius: '50%', background: 'white', margin: '0 auto 4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Pic file="trust-delivery.png" emoji="🛵" size={34} /></div>
          Fast Delivery<br /><span style={{ fontWeight: 500, fontSize: '10px' }}>At Your Doorstep</span>
        </div>
        <div style={{ background: 'linear-gradient(135deg,#d32f2f,#f4511e)' }}>
          <div style={{ width: '46px', height: '46px', borderRadius: '50%', background: 'white', margin: '0 auto 4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Pic file="trust-discount.png" emoji="🏷️" size={34} /></div>
          Special<br />Discount
        </div>
        <div style={{ background: 'linear-gradient(135deg,#2e7d32,#43a047)' }}>
          <div style={{ width: '46px', height: '46px', borderRadius: '50%', background: 'white', margin: '0 auto 4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Pic file="trust-trusted.png" emoji="✅" size={34} /></div>
          100%<br />Trusted
        </div>
      </div>

      {/* Cart bar */}
            {totalItems > 0 && (
        <div className="cart-bar">
          <div>
            <div style={{ color: 'white', fontWeight: '700', fontSize: '14px' }}>{totalItems} {totalItems === 1 ? 'item' : 'items'} • ₹{totalPrice}</div>
            <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '11px' }}>Free delivery above ₹299</div>
          </div>
          <button className="view-cart-btn" onClick={() => navigate('/cart')}>View Cart →</button>
        </div>
      )}

      {/* Bottom nav */}
      <div className="bottom-nav">
        {navItems.map(item => (
          <div key={item.label} className="nav-item" onClick={item.onClick}>
                      <NavIcon label={item.label} active={item.active} />
            {item.badge > 0 && <span className="nav-badge">{item.badge}</span>}
            <span style={{ fontSize: '10px', color: item.active ? '#e65100' : '#666', fontWeight: item.active ? '700' : '500' }}>{item.label}</span>
            {item.active && <div style={{ width: '22px', height: '3px', background: '#ff7a00', borderRadius: '2px' }} />}
          </div>
        ))}
      </div>
    </div>
  )
    }
