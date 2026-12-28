"use client";

import { useMemo, useState } from "react";
import { Search, ShoppingBag, Truck, ShieldCheck, Menu, X, Plus, Minus, Trash2, ArrowLeft } from "lucide-react";

type Product = { id: number; name: string; category: string; price: number; emoji: string; image: string; tag?: string };
const products: Product[] = [
  { id: 1, name: "دفتر ملاحظات ملون", category: "قرطاسية", price: 2500, emoji: "📒", tag: "الأكثر طلباً", image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=900&q=85" },
  { id: 2, name: "مجموعة أقلام تلوين", category: "قرطاسية", price: 4500, emoji: "🖍️", image: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=900&q=85" },
  { id: 3, name: "حقيبة أدوات مدرسية", category: "قرطاسية", price: 8500, emoji: "🎒", tag: "جديد", image: "https://images.unsplash.com/photo-1503919005314-30d93d07d823?w=900&q=85" },
  { id: 4, name: "مكعبات تركيب للأطفال", category: "ألعاب أطفال", price: 12000, emoji: "🧱", image: "https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=900&q=85" },
  { id: 5, name: "دمية دب لطيفة", category: "ألعاب أطفال", price: 9000, emoji: "🧸", image: "https://images.unsplash.com/photo-1562040506-a9b32cb51b94?w=900&q=85" },
  { id: 6, name: "سيارة أطفال", category: "ألعاب أطفال", price: 7000, emoji: "🚗", image: "https://images.unsplash.com/photo-1594787318286-3d835c1d207f?w=900&q=85" },
  { id: 7, name: "بالونات ملونة", category: "مستلزمات مناسبات", price: 3000, emoji: "🎈", image: "https://images.unsplash.com/photo-1530103862676-de8c9deBAD1?w=900&q=85" },
  { id: 8, name: "زينة عيد ميلاد", category: "مستلزمات مناسبات", price: 6500, emoji: "🎉", image: "https://images.unsplash.com/photo-1513151233558-d860c5398176?w=900&q=85" },
];

const money = (n: number) => new Intl.NumberFormat("ar-IQ").format(n) + " د.ع";

export default function Home() {
  const [category, setCategory] = useState("الكل");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("recommended");
  const [cart, setCart] = useState<Record<number, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [customer, setCustomer] = useState({ name: "", phone: "", address: "", payment: "الدفع عند الاستلام" });

  const visible = useMemo(() => {
    const filtered = products.filter(p =>
      (category === "الكل" || p.category === category) && p.name.includes(query.trim())
    );
    if (sort === "price-low") return [...filtered].sort((a, b) => a.price - b.price);
    if (sort === "price-high") return [...filtered].sort((a, b) => b.price - a.price);
    return filtered;
  }, [category, query, sort]);
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const total = products.reduce((sum, p) => sum + p.price * (cart[p.id] || 0), 0);
  const changeQty = (id: number, delta: number) => setCart(old => {
    const next = { ...old, [id]: Math.max(0, (old[id] || 0) + delta) };
    if (!next[id]) delete next[id];
    return next;
  });

  const submitOrder = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const orderLines = products
      .filter(p => cart[p.id])
      .map(p => `• ${p.name} × ${cart[p.id]} = ${money(p.price * cart[p.id])}`);
    const message = [
      "طلب تجريبي جديد من متجر ليان",
      "",
      `الاسم: ${customer.name}`,
      `هاتف الزبون: ${customer.phone}`,
      `عنوان التوصيل: ${customer.address}`,
      `طريقة الدفع: ${customer.payment}`,
      "",
      "المنتجات:",
      ...orderLines,
      "",
      `المجموع: ${money(total)}`,
      "ملاحظة: هذا طلب تجريبي من الموقع."
    ].join("\n");
    window.location.href = `https://wa.me/9647718179958?text=${encodeURIComponent(message)}`;
  };

  return <main>
    <div className="topline">توصيل داخل بغداد • تسوّق براحتك من متجر ليان</div>
    <header className="header">
      <button className="icon-btn mobile-only" aria-label="القائمة" onClick={() => setMobileMenu(!mobileMenu)}>{mobileMenu ? <X/> : <Menu/>}</button>
      <a className="brand" href="#"><span className="brand-mark">ل</span><span><b>متجر ليان</b><small>كل ما يحتاجه الصغار والمدرسة</small></span></a>
      <nav className={mobileMenu ? "nav show" : "nav"}>
        {["الكل", "قرطاسية", "ألعاب أطفال", "مستلزمات مناسبات"].map(c => <button key={c} className={category === c ? "nav-active" : ""} onClick={() => {setCategory(c); setMobileMenu(false);}}>{c}</button>)}
      </nav>
      <button className="cart-button" onClick={() => setCartOpen(true)}><ShoppingBag size={19}/> <span>السلة</span><b>{count}</b></button>
    </header>

    <div className="breadcrumbs"><span>الرئيسية</span><b>/</b><span>التسوق</span><b>/</b><strong>القرطاسية والألعاب</strong></div>
    <section className="category-banner">
      <div className="category-banner-copy"><span className="eyebrow">Layan Store · اختيارات يومية</span><h1>كل احتياجاتك<br/><em>بمكان واحد</em></h1><p>اكتشف القرطاسية، ألعاب الأطفال ومستلزمات المناسبات بأسعار واضحة وتجربة تسوق سهلة.</p></div>
      <div className="category-banner-art"><img src="https://images.unsplash.com/photo-1455390582262-044c94d277a8?w=1000&q=85" alt="قرطاسية وأدوات كتابة"/></div>
      <div className="banner-label">تسوّق واختار اللي تحبه ✦</div>
    </section>
    <section className="quick-categories">
      {["الكل","قرطاسية","ألعاب أطفال","مستلزمات مناسبات"].map((c,i)=><button key={c} onClick={()=>setCategory(c)} className={category===c?"quick-category active":"quick-category"}><span className={"quick-icon qi-"+i}>{["✦","✎","♧","♡"][i]}</span><b>{c}</b><small>{i===0?"كل المنتجات": "تصفح المجموعة"}</small></button>)}
    </section>

    <section className="products-section" id="products">
      <div className="section-head"><div><span className="eyebrow">تصفح منتجاتنا</span><h2>منتجات مختارة لك</h2></div>
        <label className="search"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="ابحث عن منتج..."/></label>
      </div>
      <div className="catalog-toolbar"><span>عرض <b>{visible.length}</b> منتجات</span><label>ترتيب حسب <select value={sort} onChange={e => setSort(e.target.value)}><option value="recommended">الأكثر ملاءمة</option><option value="price-low">السعر: الأقل أولاً</option><option value="price-high">السعر: الأعلى أولاً</option></select></label></div><div className="filters">{["الكل", "قرطاسية", "ألعاب أطفال", "مستلزمات مناسبات"].map(c => <button key={c} className={category === c ? "selected" : ""} onClick={() => setCategory(c)}>{c}</button>)}</div>
      <div className="product-grid">
        {visible.map(p => <article className="product-card" key={p.id} onClick={() => setSelectedProduct(p)} role="button" tabIndex={0} onKeyDown={e => { if (e.key === "Enter") setSelectedProduct(p); }}>
          <div className={"product-art art-" + p.id}>{p.tag && <span className="tag">{p.tag}</span>}<img src={p.image} alt={p.name} loading="lazy"/></div>
          <div className="product-info"><small>{p.category}</small><h3>{p.name}</h3><div className="product-bottom"><b>{money(p.price)}</b><button aria-label={"إضافة " + p.name} onClick={e => { e.stopPropagation(); changeQty(p.id, 1); }}><Plus size={18}/></button></div></div>
        </article>)}
        {visible.length === 0 && <p className="empty">ما لقينا منتجات تطابق بحثك.</p>}
      </div>
    </section>

    <footer><div className="footer-brand">متجر ليان <span>♡</span></div><p>اختيارات لطيفة للمدرسة واللعب والمناسبات.</p><small>© {new Date().getFullYear()} متجر ليان — بغداد، العراق</small></footer>

    {selectedProduct && <div className="overlay detail-overlay" onClick={() => setSelectedProduct(null)}><section className="product-modal" onClick={e => e.stopPropagation()}><button className="icon-btn modal-close" onClick={() => setSelectedProduct(null)} aria-label="إغلاق"><X/></button><div className={"modal-art art-" + selectedProduct.id}><img src={selectedProduct.image} alt={selectedProduct.name}/></div><div className="modal-copy"><span className="eyebrow">{selectedProduct.category}</span><h2>{selectedProduct.name}</h2><p>اختيار لطيف من متجر ليان، مناسب للاستخدام اليومي ويضيف لمسة جميلة ليومك.</p><strong>{money(selectedProduct.price)}</strong><button className="primary full" onClick={() => { changeQty(selectedProduct.id, 1); setSelectedProduct(null); }}>إضافة إلى السلة <ShoppingBag size={17}/></button></div></section></div>}

    {cartOpen && <div className="overlay" onClick={() => setCartOpen(false)}><aside className="drawer" onClick={e => e.stopPropagation()}>
      <div className="drawer-head"><h2>{checkout ? "إتمام الطلب" : "سلة التسوق"}</h2><button className="icon-btn" onClick={() => {setCartOpen(false);setCheckout(false);}}><X/></button></div>
      {!checkout ? <>
        {count === 0 ? <p className="empty">السلة فارغة حالياً. أضف منتجات تعجبك ♡</p> : products.filter(p => cart[p.id]).map(p => <div className="cart-row" key={p.id}><span className="cart-emoji"><img src={p.image} alt=""/></span><div className="cart-detail"><b>{p.name}</b><small>{money(p.price)}</small><div className="qty"><button onClick={() => changeQty(p.id,-1)}><Minus size={14}/></button><span>{cart[p.id]}</span><button onClick={() => changeQty(p.id,1)}><Plus size={14}/></button></div></div><button className="delete" onClick={() => setCart(old => ({...old,[p.id]:0}))}><Trash2 size={17}/></button></div>)}
        <div className="total"><span>المجموع</span><b>{money(total)}</b></div>
        <button className="primary full" disabled={!count} onClick={() => setCheckout(true)}>متابعة إتمام الطلب</button>
      </> : <form className="checkout-form" onSubmit={submitOrder}>
        <label>الاسم الكامل<input required value={customer.name} onChange={e => setCustomer({...customer,name:e.target.value})} placeholder="اسمك"/></label>
        <label>رقم الهاتف<input required type="tel" value={customer.phone} onChange={e => setCustomer({...customer,phone:e.target.value})} placeholder="07xxxxxxxxx"/></label>
        <label>عنوان التوصيل داخل بغداد<textarea required value={customer.address} onChange={e => setCustomer({...customer,address:e.target.value})} placeholder="المنطقة، المحلة، أقرب نقطة دالة"/></label>
        <label>طريقة الدفع<select value={customer.payment} onChange={e => setCustomer({...customer,payment:e.target.value})}><option>الدفع عند الاستلام</option><option>الدفع الإلكتروني (غير متاح في النسخة التجريبية)</option></select></label>
        <div className="total"><span>المجموع قبل أجور التوصيل</span><b>{money(total)}</b></div>
        <button className="primary full" type="submit">إرسال الطلب عبر WhatsApp</button>
        <button className="back" type="button" onClick={() => setCheckout(false)}>العودة للسلة</button>
      </form>}
    </aside></div>}
  </main>;
}