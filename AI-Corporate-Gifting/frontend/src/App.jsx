import React, { useEffect, useMemo, useState } from "react";
import { Gift, Leaf, Search, ShoppingBag, Sparkles, PackageCheck, ArrowRight } from "lucide-react";

const API = "http://localhost:5000/api";
const ML = "http://localhost:8000";
export default function App() {
  const [products,setProducts] = useState([]);
  const [cart,setCart] = useState([]);
  const [budget,setBudget] = useState(800);
  const [occasion,setOccasion] = useState("welcome");
  const [eco,setEco] = useState(true);
  const [recommendations,setRecommendations] = useState([]);
  const [loading,setLoading] = useState(false);
  const [message,setMessage] = useState("Choose your preferences and get smart gift suggestions.");
  const [search,setSearch] = useState("");
  useEffect(()=>{ fetch(`${API}/products`).then(r=>r.json()).then(setProducts).catch(()=>setMessage("Start the backend API to load the catalogue.")); },[]);
  const shown = useMemo(()=>products.filter(p=>p.name.toLowerCase().includes(search.toLowerCase())),[products,search]);
  const add = p => setCart(old=>old.some(x=>x.id===p.id)?old.map(x=>x.id===p.id?{...x,count:x.count+1}:x):[...old,{...p,count:1}]);
  const total = cart.reduce((s,p)=>s+p.price*p.count,0);
  async function getRecommendations(){
    setLoading(true); setMessage("");
    try { const r=await fetch(`${ML}/recommend`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({budget:Number(budget),occasion,eco_preference:eco,quantity:100})});
      if(!r.ok) throw new Error("ML service returned an error");
      const data=await r.json(); setRecommendations(data.recommendations); setMessage(`${data.count} matching gifts found.`);
    } catch(e){setMessage("ML service is not running yet. You can still browse and build a hamper.");}
    finally{setLoading(false);}
  }
  const cards = recommendations.length ? recommendations : shown;
  return <div className="app">
    <nav><div className="brand"><span className="brand-icon"><Gift size={21}/></span> giftwise<span className="dot">.</span></div><div className="navlinks"><a href="#discover">Discover</a><a href="#builder">Hamper Builder</a><a href="#how">How it works</a></div><a className="cart-pill" href="#builder"><ShoppingBag size={17}/> My hamper <b>{cart.reduce((s,p)=>s+p.count,0)}</b></a></nav>
    <header className="hero"><div className="hero-copy"><div className="eyebrow"><Sparkles size={15}/> THOUGHTFUL GIFTS. SMARTER BUSINESS.</div><h1>Make every<br/><em>connection</em> count.</h1><p>Discover thoughtful, sustainable corporate gifts that make employees, clients and partners feel valued.</p><a className="primary" href="#discover">Explore gifts <ArrowRight size={17}/></a><div className="trust"><span><Leaf size={15}/> Eco-conscious picks</span><span><PackageCheck size={15}/> Bulk-ready gifting</span></div></div><div className="hero-art"><div className="art-circle"></div><div className="gift-box"><div className="ribbon"></div><div className="bow">✳</div></div><div className="floating f1">A little joy, delivered ✨</div><div className="floating f2"><Leaf size={16}/> Better choices</div></div></header>
    <main>
      <section className="section" id="discover"><div className="section-heading"><div><div className="eyebrow">CURATED FOR YOUR TEAM</div><h2>Find the perfect gift</h2><p>Tell us what you're celebrating. Our recommendation engine will do the sorting.</p></div><div className="count">01 <span>/ DISCOVER</span></div></div>
        <div className="finder"><div className="field"><label>Occasion</label><select value={occasion} onChange={e=>setOccasion(e.target.value)}><option value="welcome">Employee welcome</option><option value="festival">Festive celebration</option><option value="anniversary">Work anniversary</option><option value="conference">Conference / event</option></select></div><div className="field"><label>Budget per gift (₹)</label><input type="number" min="1" value={budget} onChange={e=>setBudget(e.target.value)}/></div><label className="eco-toggle"><input type="checkbox" checked={eco} onChange={e=>setEco(e.target.checked)}/><span><Leaf size={17}/> Prioritise eco-friendly</span></label><button className="primary" onClick={getRecommendations} disabled={loading}>{loading?"Finding...":"Find my gifts"} <Sparkles size={16}/></button></div>
        <p className="status">{message}</p>
        <div className="toolbar"><div><h3>{recommendations.length?"Recommended for you":"Popular picks"}</h3><small>Thoughtful finds for meaningful moments</small></div><div className="search"><Search size={16}/><input placeholder="Search gifts..." value={search} onChange={e=>setSearch(e.target.value)}/></div></div>
        <div className="products">{cards.map(p=><article className="product" key={p.id}><div className="product-image"><img src={p.image} alt={p.name}/><span className="eco-tag"><Leaf size={13}/> {p.ecoScore}/100 eco</span></div><div className="product-info"><small>{p.category}</small><h4>{p.name}</h4><p>{p.description}</p><div className="product-bottom"><b>₹{p.price.toLocaleString("en-IN")}</b><button onClick={()=>add(p)}>Add <span>+</span></button></div></div></article>)}</div>
      </section>
      <section className="builder" id="builder"><div><div className="eyebrow">MAKE IT PERSONAL</div><h2>Build a hamper<br/>that says <em>you care.</em></h2><p>Mix and match products to create a thoughtful gift set for your people.</p><div className="hamper-list">{cart.length?cart.map(p=><div className="hamper-row" key={p.id}><span>{p.name} × {p.count}</span><b>₹{(p.price*p.count).toLocaleString("en-IN")}</b><button onClick={()=>setCart(c=>c.filter(x=>x.id!==p.id))}>Remove</button></div>):<p className="empty">Your hamper is waiting for its first gift. Add products above.</p>}</div><div className="hamper-total"><span>Selected items subtotal</span><b>₹{total.toLocaleString("en-IN")}</b></div><button className="primary" disabled={!cart.length} onClick={async()=>{try{const r=await fetch(`${API}/quote`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({items:cart.map(p=>({productId:p.id,count:p.count})),quantity:1})});const q=await r.json();alert(`Estimated quotation\\nSubtotal: ₹${q.subtotal}\\nPackaging: ₹${q.packaging}\\nShipping: ₹${q.shipping}\\nGST estimate: ₹${q.gst}\\nTotal: ₹${q.grandTotal}`)}catch{alert("Start backend to generate quotation.")}}}>Generate estimate <ArrowRight size={17}/></button></div><div className="builder-visual"><div className="hamper-emoji">🎁</div><div className="round-note">Made with<br/>meaning <span>♥</span></div></div></section>
      <section className="how" id="how"><div className="eyebrow">SIMPLE BY DESIGN</div><h2>Good gifting, in three steps.</h2><div className="steps"><div><span>01</span><h3>Share your brief</h3><p>Choose the occasion, budget and sustainability preference.</p></div><div><span>02</span><h3>Discover & customise</h3><p>Explore smart suggestions and build a hamper that feels right.</p></div><div><span>03</span><h3>Get your estimate</h3><p>Generate a transparent bulk-gifting cost estimate.</p></div></div></section>
    </main><footer><div className="brand"><Gift size={19}/> giftwise<span className="dot">.</span></div><span>Thoughtful gifting for better connections.</span><small>Prototype • Prices and tax estimates are illustrative.</small></footer>
  </div>;
}
