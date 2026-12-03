import { useEffect, useMemo, useState } from 'react';
import { Search, ShoppingBasket, MapPin, UserRound, Plus, Minus, Leaf, Truck, ShieldCheck, Menu, X, LogOut } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const fallbackProducts = [
 { _id:'p1',name:'Fresh Tomatoes',category:'Vegetables',description:'Juicy everyday tomatoes',price:32,unit:'500 g',image:'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=600&q=80',stock:50,featured:true },
 { _id:'p2',name:'Farm Potatoes',category:'Vegetables',price:28,unit:'1 kg',image:'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80',stock:60 },
 { _id:'p3',name:'Bananas',category:'Fruits',price:48,unit:'6 pcs',image:'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=600&q=80',stock:40,featured:true },
 { _id:'p4',name:'Red Apples',category:'Fruits',price:149,unit:'4 pcs',image:'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80',stock:30 },
 { _id:'p5',name:'Full Cream Milk',category:'Dairy',price:34,unit:'500 ml',image:'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80',stock:70,featured:true },
 { _id:'p6',name:'Brown Bread',category:'Bakery',price:45,unit:'1 loaf',image:'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',stock:25 },
 { _id:'p7',name:'Masala Oats',category:'Snacks',price:25,unit:'40 g',image:'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=600&q=80',stock:35 },
 { _id:'p8',name:'Orange Juice',category:'Beverages',price:99,unit:'1 L',image:'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=600&q=80',stock:20 }
];
const categories = ['All','Fruits','Vegetables','Dairy','Bakery','Snacks','Beverages'];
const money = n => `₹${Number(n).toFixed(2)}`;

export default function App() {
  const [products,setProducts] = useState(fallbackProducts);
  const [category,setCategory] = useState('All');
  const [search,setSearch] = useState('');
  const [cart,setCart] = useState({});
  const [cartOpen,setCartOpen] = useState(false);
  const [checkout,setCheckout] = useState(false);
  const [notice,setNotice] = useState('');
  const [customer,setCustomer] = useState({name:'',email:'',address:''});
  const [authOpen,setAuthOpen] = useState(false);
  const [authMode,setAuthMode] = useState('login');
  const [authForm,setAuthForm] = useState({name:'',email:'',password:''});
  const [authError,setAuthError] = useState('');
  const [authBusy,setAuthBusy] = useState(false);
  const [user,setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('bb_user') || 'null'); } catch { return null; }
  });
  const [loading,setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/products`)
      .then(r => { if (!r.ok) throw new Error('Products API unavailable'); return r.json(); })
      .then(data => { if (Array.isArray(data) && data.length) setProducts(data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => products.filter(p =>
    (category === 'All' || p.category === category) &&
    p.name.toLowerCase().includes(search.toLowerCase())
  ), [products,category,search]);

  const cartItems = products.filter(p => cart[p._id]).map(p => ({...p,quantity:cart[p._id]}));
  const count = cartItems.reduce((s,p) => s + p.quantity,0);
  const total = cartItems.reduce((s,p) => s + p.price * p.quantity,0);

  const change = (id,delta) => setCart(old => {
    const n = (old[id] || 0) + delta;
    if (n <= 0) { const copy = {...old}; delete copy[id]; return copy; }
    return {...old,[id]:n};
  });

  async function submitAuth(e) {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const endpoint = authMode === 'login' ? 'login' : 'register';
      const response = await fetch(`${API}/users/${endpoint}`, {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify(authForm)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'Unable to authenticate. Check the backend.');
      localStorage.setItem('bb_token',data.token);
      localStorage.setItem('bb_user',JSON.stringify(data.user));
      setUser(data.user);
      setAuthOpen(false);
      setAuthForm({name:'',email:'',password:''});
      setNotice(authMode === 'login' ? `Welcome back, ${data.user.name}!` : `Welcome to BigBasket, ${data.user.name}!`);
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthBusy(false);
    }
  }

  function logout() {
    localStorage.removeItem('bb_token');
    localStorage.removeItem('bb_user');
    setUser(null);
    setNotice('You have been logged out.');
  }

  async function placeOrder(e) {
    e.preventDefault();
    if (!cartItems.length) return;
    try {
      const response = await fetch(`${API}/orders`, {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({
          customerName:customer.name,
          customerEmail:customer.email,
          address:customer.address,
          paymentMethod:'Cash on delivery',
          items:cartItems.map(p => ({productId:p._id,quantity:p.quantity}))
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Order failed');
      setNotice(`Order placed! Order ID: ${data._id}`);
      setCart({});
      setCheckout(false);
      setCartOpen(false);
    } catch (err) {
      setNotice(`Order could not be saved: ${err.message}. Check MongoDB and backend, then seed products.`);
      setCheckout(false);
    }
  }

  return <div className="app">
    <div className="topline">Fresh groceries delivered to your doorstep <span>Free delivery on orders above ₹499</span></div>
    <header className="header">
      <a className="brand" href="#home"><span className="brand-mark"><ShoppingBasket size={28}/></span><span>big<span>basket</span><small>GROCERY MARKET</small></span></a>
      <button className="location"><MapPin size={18}/><span><small>Deliver to</small><b>Your location</b></span></button>
      <div className="search"><Search size={20}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search for fruits, vegetables, groceries..."/><button onClick={()=>setSearch('')}>Clear</button></div>
      {user ? <div className="user-actions"><span className="welcome-user">Hi, {user.name}</span><button className="account" onClick={logout}><LogOut size={19}/><span>Logout</span></button></div> : <button className="account" onClick={()=>{setAuthMode('login');setAuthError('');setAuthOpen(true);}}><UserRound size={21}/><span>Login</span></button>}
      <button className="cart-btn" onClick={()=>setCartOpen(true)}><ShoppingBasket size={21}/><span>My Basket</span><b>{count}</b></button>
    </header>
    <nav className="nav"><button className="all-cats"><Menu size={18}/> Shop by Category</button>{categories.slice(1).map(c=><button key={c} className={category===c?'selected':''} onClick={()=>setCategory(c)}>{c}</button>)}</nav>
    <main id="home">
      <section className="hero"><div className="hero-copy"><p className="eyebrow"><Leaf size={15}/> GOOD FOOD. GOOD MOOD.</p><h1>Freshness you can<br/><em>feel good</em> about.</h1><p>Everyday groceries, farm-fresh produce and pantry essentials delivered with care.</p><button onClick={()=>{setCategory('All');document.getElementById('products')?.scrollIntoView({behavior:'smooth'});}}>Shop groceries <span>→</span></button></div><div className="hero-art"><div className="hero-circle"></div><img src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=85" alt="Fresh grocery vegetables"/></div><div className="hero-tag">FRESH<br/><b>EVERY DAY</b></div></section>
      <section className="benefits"><div><Truck/><span><b>Fast delivery</b><small>At your convenience</small></span></div><div><Leaf/><span><b>Fresh & quality</b><small>Carefully selected</small></span></div><div><ShieldCheck/><span><b>Safe shopping</b><small>Easy and secure</small></span></div></section>
      <section className="products-section" id="products"><div className="section-heading"><div><p className="eyebrow">YOUR DAILY ESSENTIALS</p><h2>Shop <em>fresh</em> groceries</h2></div><div className="category-pills">{categories.map(c=><button key={c} onClick={()=>setCategory(c)} className={category===c?'active':''}>{c}</button>)}</div></div><div className="product-grid">{filtered.map(p=><article className="product" key={p._id}><div className="product-image"><img src={p.image||'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=500&q=80'} alt={p.name}/>{p.featured&&<span className="fresh-label">FRESH PICK</span>}</div><div className="product-info"><small>{p.category}</small><h3>{p.name}</h3><p className="unit">{p.unit||'1 pc'}</p><div className="buy-row"><strong>{money(p.price)}</strong>{cart[p._id]?<div className="qty"><button onClick={()=>change(p._id,-1)}><Minus size={14}/></button><b>{cart[p._id]}</b><button onClick={()=>change(p._id,1)}><Plus size={14}/></button></div>:<button className="add" onClick={()=>change(p._id,1)}><Plus size={15}/> ADD</button>}</div></div></article>)}</div>{!filtered.length&&<div className="empty">No groceries found. Try another search.</div>}</section>
      <section className="newsletter"><div><p className="eyebrow">A LITTLE FRESHNESS IN YOUR INBOX</p><h2>Get the good stuff.</h2><p>Seasonal picks, new arrivals and special offers.</p></div><form onSubmit={e=>{e.preventDefault();setNotice('Thanks for subscribing!')}}><input type="email" placeholder="Your email address" required/><button>Subscribe</button></form></section>
    </main>
    <footer><div className="brand"><span className="brand-mark"><ShoppingBasket size={25}/></span><span>big<span>basket</span><small>GROCERY MARKET</small></span></div><p>Fresh groceries, happier homes.</p><small>Demo project for learning MERN stack · Not affiliated with BigBasket</small></footer>

    {authOpen && <div className="auth-overlay" onClick={()=>setAuthOpen(false)}>
      <section className="auth-card" onClick={e=>e.stopPropagation()}>
        <button className="auth-close" aria-label="Close login" onClick={()=>setAuthOpen(false)}><X size={20}/></button>
        <div className="auth-logo"><span className="brand-mark"><ShoppingBasket size={25}/></span><h2>big<span>basket</span></h2></div>
        <p className="auth-subtitle">{authMode === 'login' ? 'Login to your account' : 'Create your BigBasket account'}</p>
        <form onSubmit={submitAuth} className="auth-form">
          {authMode === 'register' && <label>Full name<input autoComplete="name" value={authForm.name} onChange={e=>setAuthForm({...authForm,name:e.target.value})} placeholder="Enter your name" required/></label>}
          <label>Email address<input type="email" autoComplete="email" value={authForm.email} onChange={e=>setAuthForm({...authForm,email:e.target.value})} placeholder="you@example.com" required/></label>
          <label>Password<input type="password" autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} minLength={6} value={authForm.password} onChange={e=>setAuthForm({...authForm,password:e.target.value})} placeholder="At least 6 characters" required/></label>
          {authError && <p className="auth-error">{authError}</p>}
          <button className="auth-submit" disabled={authBusy}>{authBusy ? 'Please wait...' : authMode === 'login' ? 'Login' : 'Create account'}</button>
        </form>
        <p className="auth-switch">{authMode === 'login' ? "Don't have an account?" : 'Already have an account?'} <button onClick={()=>{setAuthMode(authMode === 'login' ? 'register' : 'login');setAuthError('');}}> {authMode === 'login' ? 'Register' : 'Login'}</button></p>
      </section>
    </div>}

    {notice && <div className="toast"><span>{notice}</span><button onClick={()=>setNotice('')}><X size={16}/></button></div>}
    {cartOpen && <div className="overlay" onClick={()=>setCartOpen(false)}><aside className="drawer" onClick={e=>e.stopPropagation()}><div className="drawer-head"><div><h2>Your basket</h2><small>{count} items</small></div><button onClick={()=>setCartOpen(false)}><X/></button></div>{checkout?<form className="checkout" onSubmit={placeOrder}><h3>Delivery details</h3><input required placeholder="Full name" value={customer.name} onChange={e=>setCustomer({...customer,name:e.target.value})}/><input type="email" placeholder="Email (optional)" value={customer.email} onChange={e=>setCustomer({...customer,email:e.target.value})}/><textarea required placeholder="Delivery address" value={customer.address} onChange={e=>setCustomer({...customer,address:e.target.value})}/><p>Payment: Cash on delivery (demo)</p><button className="checkout-btn">Place order · {money(total)}</button><button type="button" className="back" onClick={()=>setCheckout(false)}>Back to basket</button></form>:<>{cartItems.length?<div className="drawer-items">{cartItems.map(p=><div className="drawer-item" key={p._id}><img src={p.image} alt=""/><div className="drawer-name"><b>{p.name}</b><small>{p.unit}</small><strong>{money(p.price*p.quantity)}</strong></div><div className="qty"><button onClick={()=>change(p._id,-1)}><Minus size={14}/></button><b>{p.quantity}</b><button onClick={()=>change(p._id,1)}><Plus size={14}/></button></div></div>)}</div>:<div className="empty-cart"><ShoppingBasket size={48}/><h3>Your basket is empty</h3><p>Add fresh groceries to get started.</p><button onClick={()=>setCartOpen(false)}>Continue shopping</button></div>}<div className="drawer-bottom"><div><span>Subtotal</span><b>{money(total)}</b></div><small>Delivery charges calculated at checkout.</small><button disabled={!cartItems.length} className="checkout-btn" onClick={()=>setCheckout(true)}>Proceed to checkout</button></div></>}</aside></div>}
  </div>;
}
