"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LayoutDashboard, Package, ShoppingCart, Megaphone, Users, SlidersHorizontal } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";

type Tab = "overview"|"products"|"orders"|"settings"|"abandoned"|"builder";

export default function AdminPage() {
  const router = useRouter();
  const [tab,setTab] = useState<Tab>("overview");
  const [products,setProducts] = useState<any[]>([]);
  const [orders,setOrders] = useState<any[]>([]);
  const [abandoned,setAbandoned] = useState<any[]>([]);
  const [settings,setSettings] = useState<Record<string,string>>({});
  const [categories,setCategories] = useState<any[]>([]);

  async function load() {
    const [p,o,a,s,c] = await Promise.all([
      fetch("/api/admin/products"), fetch("/api/admin/orders"),
      fetch("/api/admin/abandoned-carts"), fetch("/api/admin/settings"), fetch("/api/admin/categories"),
    ]);
    if (p.ok) setProducts(await p.json());
    if (o.ok) setOrders(await o.json());
    if (a.ok) setAbandoned(await a.json());
    if (s.ok) setSettings(await s.json());
    if (c.ok) setCategories(await c.json());
  }
  useEffect(() => { load(); }, []);

  async function logout() { await fetch("/api/admin/auth/logout",{method:"POST"}); router.replace("/admin/login"); }
  const nav: [Tab,string,any][] = [
    ["overview","نظرة عامة",LayoutDashboard],
    ["products","المنتجات",Package],
    ["orders","الطلبات",ShoppingCart],
    ["settings","الإعدادات",Megaphone],
    ["builder","مصمم السبح",SlidersHorizontal],
    ["abandoned","السلات المتروكة",Users],
  ];

  return (
    <main className="min-h-screen bg-[#F4F0E9] flex" dir="rtl">
      <aside className="w-64 bg-[#231C18] text-[#F4F0E9] p-6 hidden md:block">
        <div className="mb-10 [&_*]:text-[#F4F0E9]"><BrandLogo href="" tagline /></div>
        <nav className="space-y-2">{nav.map(([id,label,Icon]:any)=><button key={id} onClick={()=>setTab(id)} className={`w-full flex gap-3 p-3 rounded-[2px] ${tab===id?"bg-[#8C5E3C]":"hover:bg-white/5"}`}><Icon size={19}/>{label}</button>)}</nav>
      </aside>
      <div className="flex-1 p-5 sm:p-8">
        <header className="flex justify-between items-center mb-8"><div><p className="text-sm text-[#A69B8D]">لوحة تسبيح | TASBEEH</p><h2 className="text-3xl">الإدارة</h2></div><button onClick={logout} className="outline-btn">تسجيل خروج</button></header>
        {tab==="overview" && <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">{[[`المنتجات`,products.length],[`الطلبات`,orders.length],[`تحويلات معلّقة`,orders.filter(o=>o.paymentStatus==="PENDING").length],[`السلات المتروكة`,abandoned.length]].map(([t,v])=> <div key={t as string} className="bg-[#EAE3D8] rounded-[2px] border border-[#B8AFA3] p-5"><p className="text-sm text-[#A69B8D]">{t as string}</p><b className="block text-2xl mt-2">{v as any}</b></div>)}</div>}
        {tab==="products" && <ProductsPanel products={products} categories={categories} reload={load} />}
        {tab==="orders" && <OrdersPanel orders={orders} reload={load} />}
        {tab==="settings" && <SettingsPanel settings={settings} reload={load} />}
        {tab==="builder" && <BuilderOptionsPanel />}
        {tab==="abandoned" && <section className="bg-[#EAE3D8] rounded-[2px] p-5 border border-[#B8AFA3]"><h3 className="text-2xl mb-5">السلات المتروكة</h3>{abandoned.map((cart)=><div key={cart.id} className="border-t p-4 flex justify-between"><span>{cart.customerName || "عميل"} · {cart.customerPhone}</span><b>{new Date(cart.createdAt).toLocaleDateString("ar")}</b></div>)}</section>}
      </div>
    </main>
  );
}

function BuilderOptionsPanel() {
  const groups=[["MATERIAL","الخامات"],["BEAD_COUNT","عدد الخرز"],["BEAD_SIZE","مقاس الخرز"],["TASSEL","الكركوشة"],["ENGRAVING","النقش"]] as const;
  const [group,setGroup]=useState<string>("MATERIAL");
  const [options,setOptions]=useState<any[]>([]);
  async function load(){const r=await fetch("/api/admin/builder-options");if(r.ok)setOptions(await r.json());}
  useEffect(()=>{load()},[]);
  async function create(e:any){e.preventDefault();const f=new FormData(e.currentTarget);await fetch("/api/admin/builder-options",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({group,nameAr:String(f.get("nameAr")),priceSAR:Number(f.get("priceSAR")),isActive:true,sortOrder:Number(f.get("sortOrder")||0)})});e.currentTarget.reset();load();}
  async function update(id:string,data:any){await fetch(`/api/admin/builder-options/${id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});load();}
  async function remove(id:string){await fetch(`/api/admin/builder-options/${id}`,{method:"DELETE"});load();}
  const filtered=options.filter(o=>o.group===group);
  return <section className="bg-[#EAE3D8] rounded-[2px] p-5 border border-[#B8AFA3]"><h3 className="text-2xl mb-5">مصمم السبح</h3><div className="flex gap-2 flex-wrap mb-5">{groups.map(([key,label])=> <button key={key} onClick={()=>setGroup(key)} className={`px-3 py-2 rounded-[2px] ${group===key?"bg-[#231C18] text-white":"border"}`}>{label}</button>)}</div>
    <form onSubmit={create} className="grid sm:grid-cols-4 gap-2 mb-5"><input name="nameAr" required placeholder="اسم الخيار" className="border p-2 rounded"/><input name="priceSAR" type="number" step="0.01" required placeholder="السعر المضاف" className="border p-2 rounded"/><input name="sortOrder" type="number" placeholder="الترتيب" className="border p-2 rounded"/><button className="lux-btn">إضافة</button></form>
    <div className="divide-y">{filtered.map(o=> <div key={o.id} className="py-3 grid sm:grid-cols-[1fr_100px_80px_auto] gap-3 items-center"><input defaultValue={o.nameAr} onBlur={e=>update(o.id,{nameAr:e.target.value})} className="border p-2 rounded"/><input defaultValue={o.priceSAR} type="number" step="0.01" onBlur={e=>update(o.id,{priceSAR:Number(e.target.value)})} className="border p-2 rounded"/><input defaultValue={o.sortOrder} type="number" onBlur={e=>update(o.id,{sortOrder:Number(e.target.value)})} className="border p-2 rounded"/><div className="flex gap-3"><button onClick={()=>update(o.id,{isActive:!o.isActive})} className={o.isActive?"text-green-700":"text-red-700"}>{o.isActive?"متاح":"مخفى"}</button><button onClick={()=>remove(o.id)} className="text-red-700">حذف</button></div></div>)}</div>
  </section>;
}

function ProductsPanel({products,categories,reload}:{products:any[];categories:any[];reload:()=>Promise<void>}) {
  const [images,setImages]=useState<string[]>([]);
  const [videoUrl,setVideoUrl]=useState("");
  const [editing,setEditing]=useState<any>(null);
  async function upload(files:FileList|null,kind:"image"|"video") {
    if (!files?.length) return;
    for (const file of Array.from(files)) {
      const form=new FormData(); form.set("file",file);
      const response=await fetch("/api/upload",{method:"POST",body:form});
      const data=await response.json();
      if (!response.ok) { alert(data.error || "تعذر رفع الملف"); continue; }
      if (kind==="video") setVideoUrl(data.url); else setImages(current=>[...current,data.url]);
    }
  }
  async function remove(id:string){ await fetch(`/api/admin/products/${id}`,{method:"DELETE"}); await reload(); }
  async function create(event:any) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await fetch("/api/admin/products",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
      sku:String(form.get("sku")),nameAr:String(form.get("nameAr")),slug:String(form.get("slug")),
      descriptionAr:"",material:String(form.get("material")),beadCount:33,beadSize:"10 مم",beadCut:"دائري",
      weightGrams:85,tasselType:"فضة عيار 925",basePriceSAR:Number(form.get("price")),stock:Number(form.get("stock")),
      isUnique:false,isFeatured:false,images,videoUrl:videoUrl || null,categoryId:String(form.get("categoryId")),
    })});
    event.currentTarget.reset(); setImages([]); setVideoUrl(""); await reload();
  }
  async function updateStock(id:string,stock:number){ await fetch(`/api/admin/products/${id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({stock})}); await reload(); }
  async function saveEdit() {
    if (!editing) return;
    await fetch(`/api/admin/products/${editing.id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({images,videoUrl:videoUrl || null})});
    setEditing(null); setImages([]); setVideoUrl(""); await reload();
  }
  return <section className="bg-[#EAE3D8] rounded-[2px] p-5 border border-[#B8AFA3]">
    <h3 className="text-2xl mb-5">المنتجات</h3>
    <form onSubmit={create} className="grid sm:grid-cols-3 gap-2 mb-6">
      {["sku","nameAr","slug","material","price","stock"].map(name=><input key={name} name={name} required className="border p-2 rounded" placeholder={name}/>)}
      <select name="categoryId" required className="border p-2 rounded"><option value="">اختر التصنيف</option>{categories.map(c=><option key={c.id} value={c.id}>{c.nameAr}</option>)}</select>
      <label className="text-sm">صور المنتج (حتى 5 ميغابايت لكل صورة)<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={e=>upload(e.target.files,"image")} /></label>
      <label className="text-sm">فيديو اختياري (MP4 حتى 15 ميغابايت)<input type="file" accept="video/mp4" onChange={e=>upload(e.target.files,"video")} /></label>
      <button className="lux-btn">إضافة منتج</button>
    </form>
    {editing && <div className="border rounded-xl p-4 mb-5">
      <h4 className="font-bold mb-3">تعديل وسائط: {editing.nameAr}</h4>
      {images.length > 0 ? <div className="flex flex-wrap gap-3 mb-4">{images.map((image,index)=><div key={`${image}-${index}`} className="relative"><img src={image} alt="" className="w-20 h-20 object-cover rounded-[2px] border" onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src="/placeholder.svg";}} /><button type="button" onClick={()=>setImages(current=>current.filter((_,i)=>i!==index))} className="absolute -top-2 -left-2 bg-red-700 text-white rounded-full w-6 h-6" aria-label="حذف الصورة">×</button></div>)}</div> : <p className="text-sm text-[#A69B8D] mb-4">لا توجد صور حاليًا</p>}
      <label className="block text-sm mb-3">صور متعددة<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={e=>upload(e.target.files,"image")} /></label>
      <label className="block text-sm mb-3">فيديو MP4<input type="file" accept="video/mp4" onChange={e=>upload(e.target.files,"video")} /></label>
      <button onClick={saveEdit} className="lux-btn">حفظ الوسائط</button>
    </div>}
    <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b"><th className="p-3">المنتج</th><th>السعر</th><th>المخزون</th><th>إجراء</th></tr></thead><tbody>{products.map(p=><tr key={p.id} className="border-b">
      <td className="p-3"><div className="flex items-center gap-3">
        {p.images?.[0] ? <img src={p.images[0]} alt="" className="w-14 h-14 rounded-[2px] object-cover border" onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src="/placeholder.svg";}} /> : <div className="w-14 h-14 rounded-[2px] bg-[#EAE3D8] border grid place-items-center text-[10px] text-[#A69B8D] text-center">لا توجد صورة</div>}
        <span>{p.nameAr}</span>
      </div></td>
      <td>{p.basePriceSAR}</td><td><input type="number" defaultValue={p.stock} onBlur={e=>updateStock(p.id,Number(e.target.value))} className="border w-20 p-1 rounded"/></td>
      <td className="flex gap-3"><button onClick={()=>{setEditing(p);setImages(p.images||[]);setVideoUrl(p.videoUrl||"");}} className="text-[#231C18]">تعديل الوسائط</button><button onClick={()=>remove(p.id)} className="text-red-700">حذف</button></td>
    </tr>)}</tbody></table></div>
  </section>;
}

function OrdersPanel({orders,reload}:{orders:any[];reload:()=>Promise<void>}){
  async function update(id:string,data:any){ await fetch(`/api/admin/orders/${id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)}); await reload(); }
  return <section className="bg-[#EAE3D8] rounded-[2px] p-5 border border-[#B8AFA3]"><h3 className="text-2xl mb-5">الطلبات</h3>{orders.map(o=><div key={o.id} className="border-t p-4 grid sm:grid-cols-[1fr_auto] gap-3"><div><b>{o.orderNumber}</b> · {o.customerName}<p className="text-sm text-[#A69B8D]">{o.country} · {o.paymentStatus}</p></div><div className="flex gap-2"><select defaultValue={o.orderStatus} onChange={e=>update(o.id,{orderStatus:e.target.value})} className="border p-2 rounded-[2px]"><option>NEW</option><option>CONFIRMED</option><option>SHIPPED</option><option>DELIVERED</option><option>CANCELLED</option><option>RETURNED</option></select>{o.paymentMethod && <button onClick={()=>update(o.id,{paymentAction:"approve"})} className="text-green-700">اعتماد</button>}</div></div>)}</section>;
}

function SettingsPanel({settings,reload}:{settings:Record<string,string>;reload:()=>Promise<void>}){
  const [values,setValues]=useState(settings);
  useEffect(()=>setValues(settings),[settings]);
  async function save(){ await fetch("/api/admin/settings",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(values)}); await reload(); }
  const keys=[["META_PIXEL_ID","Meta Pixel ID"],["TIKTOK_PIXEL_ID","TikTok Pixel ID"],["WHATSAPP_NUMBER","رقم واتساب"],["SAR_TO_EGP","سعر صرف الجنيه"],["SHIPPING_SAR","الشحن السعودية"]];
  return <section className="bg-[#EAE3D8] rounded-[2px] p-6 border border-[#B8AFA3]"><h3 className="text-2xl">الإعدادات</h3><div className="grid sm:grid-cols-2 gap-4 mt-6">{keys.map(([key,label])=><input key={key} value={values[key]||""} onChange={e=>setValues({...values,[key]:e.target.value})} className="border border-[#B8AFA3] bg-transparent p-3 rounded-[2px]" placeholder={label}/>)}</div><button onClick={save} className="lux-btn mt-5">حفظ الإعدادات</button></section>;
}
