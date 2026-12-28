"use client";

import { useEffect, useState, type FormEvent } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";
import { LogOut, Plus, Pencil, Trash2, Upload, Package, ShoppingBag, Image as ImageIcon } from "lucide-react";

type Product = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  image_url: string;
  stock: number;
  tag: string | null;
  active: boolean;
};

const emptyForm = {
  name: "", category: "قرطاسية", description: "", price: "0",
  image_url: "", stock: "0", tag: "", active: true
};

const money = (n: number) => new Intl.NumberFormat("ar-IQ").format(n) + " د.ع";

export default function AdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => setUser(data.user?.id ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user?.id ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) loadProducts();
  }, [user]);

  async function loadProducts() {
    if (!supabase) return;
    setLoading(true);
    const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
    if (error) setMessage(error.message);
    else setProducts((data ?? []) as Product[]);
    setLoading(false);
  }

  async function signIn(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true); setMessage("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMessage("تعذر تسجيل الدخول: " + error.message);
    setLoading(false);
  }

  async function saveProduct(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true); setMessage("");
    let imageUrl = form.image_url;
    if (file) {
      const ext = file.name.split(".").pop() || "jpg";
      const path = Date.now() + "-" + Math.random().toString(36).slice(2) + "." + ext;
      const { error: uploadError } = await supabase.storage.from("product-images").upload(path, file, { upsert: false });
      if (uploadError) { setMessage("فشل رفع الصورة: " + uploadError.message); setLoading(false); return; }
      imageUrl = supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
    }
    const payload = {
      name: form.name.trim(), category: form.category, description: form.description.trim(),
      price: Math.max(0, Number(form.price) || 0), image_url: imageUrl,
      stock: Math.max(0, Number(form.stock) || 0), tag: form.tag.trim() || null, active: form.active
    };
    const result = editing
      ? await supabase.from("products").update(payload).eq("id", editing)
      : await supabase.from("products").insert(payload);
    if (result.error) setMessage("تعذر حفظ المنتج: " + result.error.message);
    else { setMessage("تم حفظ المنتج بنجاح"); setForm(emptyForm); setEditing(null); setFile(null); await loadProducts(); }
    setLoading(false);
  }

  function editProduct(p: Product) {
    setEditing(p.id);
    setForm({ name: p.name, category: p.category, description: p.description || "", price: String(p.price), image_url: p.image_url || "", stock: String(p.stock), tag: p.tag || "", active: p.active });
    setFile(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteProduct(id: string) {
    if (!supabase || !window.confirm("متأكد تريد حذف هذا المنتج؟")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) setMessage("تعذر الحذف: " + error.message);
    else { setMessage("تم حذف المنتج"); await loadProducts(); }
  }

  if (!isSupabaseConfigured) return <main style={styles.page}><section style={styles.panel}><h1>إعداد متجر Layan Store</h1><p>ربط قاعدة البيانات لم يكتمل بعد. نحتاج رابط مشروع Supabase ومفتاحه العام، ثم نضيفهما إلى إعدادات Vercel.</p></section></main>;

  if (!user) return <main style={styles.page}><form onSubmit={signIn} style={styles.login}>
    <div style={styles.logo}>ل</div><h1>إدارة Layan Store</h1><p style={styles.muted}>سجّل الدخول إلى لوحة التحكم الخاصة بك</p>
    <label style={styles.label}>البريد الإلكتروني<input style={styles.input} type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
    <label style={styles.label}>كلمة المرور<input style={styles.input} type="password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
    <button style={styles.primary} disabled={loading}>{loading ? "جارٍ الدخول..." : "تسجيل الدخول"}</button>
    {message && <p style={styles.notice}>{message}</p>}
  </form></main>;

  return <main style={styles.page}>
    <header style={styles.header}><div><span style={styles.kicker}>لوحة الإدارة</span><h1>أهلاً بك في متجر ليان</h1><p style={styles.muted}>تحكم بالمنتجات والصور والأسعار والمخزون.</p></div><button style={styles.outline} onClick={() => supabase?.auth.signOut()}><LogOut size={16}/> خروج</button></header>
    <div style={styles.stats}><div style={styles.stat}><Package/><span>عدد المنتجات</span><b>{products.length}</b></div><div style={styles.stat}><ShoppingBag/><span>إدارة المنتجات</span><b>مباشرة</b></div></div>
    <section style={styles.panel}>
      <h2>{editing ? "تعديل المنتج" : "إضافة منتج جديد"}</h2>
      <form onSubmit={saveProduct} style={styles.form}>
        <label style={styles.label}>اسم المنتج<input required style={styles.input} value={form.name} onChange={e => setForm({...form,name:e.target.value})} placeholder="مثلاً: دفتر ملاحظات"/></label>
        <label style={styles.label}>القسم<select style={styles.input} value={form.category} onChange={e => setForm({...form,category:e.target.value})}><option>قرطاسية</option><option>ألعاب أطفال</option><option>مستلزمات مناسبات</option></select></label>
        <label style={styles.label}>السعر بالدينار<input required min="0" type="number" style={styles.input} value={form.price} onChange={e => setForm({...form,price:e.target.value})}/></label>
        <label style={styles.label}>الكمية المتوفرة<input min="0" type="number" style={styles.input} value={form.stock} onChange={e => setForm({...form,stock:e.target.value})}/></label>
        <label style={styles.label}>شارة اختيارية<input style={styles.input} value={form.tag} onChange={e => setForm({...form,tag:e.target.value})} placeholder="جديد / الأكثر طلباً"/></label>
        <label style={styles.label}>وصف المنتج<textarea style={{...styles.input,minHeight:82}} value={form.description} onChange={e => setForm({...form,description:e.target.value})}/></label>
        <label style={styles.label}>صورة المنتج<input style={styles.input} type="file" accept="image/png,image/jpeg,image/webp" onChange={e => setFile(e.target.files?.[0] ?? null)}/><small style={styles.muted}>PNG أو JPG أو WEBP، بحد أقصى 5MB.</small></label>
        {form.image_url && !file && <img src={form.image_url} alt="صورة المنتج الحالية" style={styles.preview}/>}
        {file && <p style={styles.muted}><ImageIcon size={15}/> {file.name}</p>}
        <label style={styles.check}><input type="checkbox" checked={form.active} onChange={e => setForm({...form,active:e.target.checked})}/> عرض المنتج في المتجر</label>
        <div style={styles.actions}><button style={styles.primary} disabled={loading}><Upload size={16}/>{loading ? "جارٍ الحفظ..." : editing ? "حفظ التعديلات" : "إضافة المنتج"}</button>{editing && <button type="button" style={styles.outline} onClick={() => {setEditing(null);setForm(emptyForm);setFile(null);}}>إلغاء</button>}</div>
      </form>
      {message && <p style={styles.notice}>{message}</p>}
    </section>
    <section style={styles.panel}><div style={styles.listHead}><h2>منتجات المتجر</h2><button style={styles.outline} onClick={loadProducts}>تحديث</button></div>
      {loading && <p style={styles.muted}>جارٍ التحميل...</p>}
      <div style={styles.products}>{products.map(p => <article key={p.id} style={styles.product}>
        {p.image_url ? <img src={p.image_url} alt={p.name} style={styles.thumb}/> : <div style={styles.thumb}><ImageIcon/></div>}
        <div style={{flex:1,minWidth:0}}><b>{p.name}</b><p style={styles.muted}>{p.category} · {money(p.price)} · الكمية: {p.stock}</p><small style={styles.muted}>{p.active ? "ظاهر في المتجر" : "مخفي"}</small></div>
        <button aria-label="تعديل" style={styles.icon} onClick={() => editProduct(p)}><Pencil size={17}/></button><button aria-label="حذف" style={{...styles.icon,color:"#b33"}} onClick={() => deleteProduct(p.id)}><Trash2 size={17}/></button>
      </article>)}</div>
    </section>
  </main>;
}

const styles: Record<string, React.CSSProperties> = {
  page:{minHeight:"100vh",background:"#f5f8f5",padding:"28px 16px 70px",color:"#18372a",fontFamily:"inherit"},
  login:{maxWidth:420,margin:"8vh auto",background:"#fff",padding:30,borderRadius:20,border:"1px solid #e3ebe4",display:"grid",gap:16,boxShadow:"0 12px 40px #173d2510"},
  logo:{width:54,height:54,borderRadius:16,background:"#16834b",color:"#fff",display:"grid",placeItems:"center",fontSize:30,fontWeight:800},
  header:{maxWidth:1050,margin:"0 auto 22px",display:"flex",justifyContent:"space-between",alignItems:"center",gap:16},
  kicker:{color:"#16834b",fontSize:12,fontWeight:700}, muted:{color:"#77877d",fontSize:12,lineHeight:1.8},
  panel:{maxWidth:1050,margin:"18px auto",background:"#fff",padding:22,borderRadius:16,border:"1px solid #e3ebe4"},
  label:{display:"grid",gap:7,fontSize:12,fontWeight:700},
  input:{width:"100%",padding:"12px 13px",border:"1px solid #dfe8e1",borderRadius:9,background:"#fff",color:"#18372a",font:"inherit",fontSize:13},
  primary:{display:"inline-flex",alignItems:"center",justifyContent:"center",gap:8,background:"#16834b",color:"#fff",border:0,borderRadius:9,padding:"12px 18px",font:"inherit",fontSize:13,fontWeight:700,cursor:"pointer"},
  outline:{display:"inline-flex",alignItems:"center",justifyContent:"center",gap:8,background:"#fff",color:"#315a40",border:"1px solid #dce8df",borderRadius:9,padding:"10px 14px",font:"inherit",fontSize:12,cursor:"pointer"},
  form:{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:15,marginTop:18},
  actions:{display:"flex",gap:10,alignItems:"center",gridColumn:"1 / -1"},
  check:{display:"flex",gap:9,alignItems:"center",fontSize:12},
  preview:{width:110,height:100,objectFit:"contain",border:"1px solid #e3ebe4",borderRadius:10,padding:5},
  notice:{background:"#eef7f0",color:"#23623c",padding:12,borderRadius:9,fontSize:12},
  stats:{maxWidth:1050,margin:"0 auto",display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:12},
  stat:{background:"#fff",border:"1px solid #e3ebe4",borderRadius:14,padding:17,display:"grid",gap:8,fontSize:12},
  products:{display:"grid",gap:0}, product:{display:"flex",alignItems:"center",gap:12,padding:"12px 0",borderBottom:"1px solid #edf1ed"},
  thumb:{width:62,height:62,objectFit:"contain",borderRadius:10,background:"#f5f8f5",padding:4},
  icon:{border:0,background:"#eef7f0",color:"#16834b",width:36,height:36,borderRadius:9,display:"grid",placeItems:"center",cursor:"pointer"},
  listHead:{display:"flex",justifyContent:"space-between",alignItems:"center"}
};
