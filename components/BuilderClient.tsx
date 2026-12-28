"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { trackPixel } from "@/lib/pixels";
import { useCart } from "@/store/cart";

type Option = { id:string; group:string; nameAr:string; priceSAR:number; colorHex?:string|null; imageUrl?:string|null };

export default function BuilderClient() {
  const [options,setOptions]=useState<Option[]>([]);
  const [step,setStep]=useState(1);
  const [material,setMaterial]=useState<Option>();
  const [count,setCount]=useState<Option>();
  const [size,setSize]=useState<Option>();
  const [tassel,setTassel]=useState<Option>();
  const [engraving,setEngraving]=useState<Option>();
  const [engravingText,setEngravingText]=useState("");
  const [review,setReview]=useState(false);
  const [toast,setToast]=useState("");
  const [loadError,setLoadError]=useState("");
  const add=useCart(s=>s.add);

  useEffect(()=>{
    let active=true;
    fetch("/api/builder-options")
      .then(async (response)=>{
        if (!response.ok) throw new Error("Builder options unavailable");
        return response.json();
      })
      .then((data)=>{
        if (!active || !Array.isArray(data)) return;
        setOptions(data);
        setMaterial(data.find(o=>o.group==="MATERIAL"));
        setCount(data.find(o=>o.group==="BEAD_COUNT"));
        setSize(data.find(o=>o.group==="BEAD_SIZE"));
        setTassel(data.find(o=>o.group==="TASSEL"));
        setEngraving(data.find(o=>o.group==="ENGRAVING"));
      })
      .catch(()=>{
        if (active) setLoadError("جاري الاتصال بالمتجر، أعد تحديث الصفحة");
      });
    return ()=>{ active=false; };
  },[]);
  const groups=(g:string)=>options.filter(o=>o.group===g);
  const base=650;
  const total=base+(material?.priceSAR||0)+(count?.priceSAR||0)+(size?.priceSAR||0)+(tassel?.priceSAR||0)+(engraving?.priceSAR||0);

  function addCustom() {
    const config={material:material?.nameAr,beadCount:count?.nameAr,beadSize:size?.nameAr,tassel:tassel?.nameAr,engraving:engraving?.nameAr,engravingText};
    add({key:`custom-${JSON.stringify(config)}-${Date.now()}`,nameAr:"سبحة مصممة خصيصًا",unitPrice:total,quantity:1,customConfigJson:config});
    trackPixel("AddToCart",{value:total,currency:"SAR",content_name:"Custom Rosary"});
    setToast("تمت إضافة التصميم إلى السلة ✓");
    setReview(false);
  }

  const picker=(group:string,value:Option|undefined,set:(o:Option)=>void)=>{
    return <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{groups(group).map(option=><button key={option.id} onClick={()=>set(option)} className={`p-5 rounded-[2px] border text-right ${value?.id===option.id?"border-[#231C18] bg-[#EAE3D8]":"border-[#B8AFA3]"}`}><span className="block">{option.nameAr}</span><small className="text-[#A69B8D]">{option.priceSAR ? `+${option.priceSAR} ر.س`:"مشمول"}</small></button>)}</div>;
  };

  return (
    <div className="container py-10 sm:py-16">
      <p className="text-[#8C5E3C] text-center">مصمم تسبيح | TASBEEH</p><h1 className="text-5xl text-center mt-2">صمّم سبحتك</h1>
      {loadError && <p className="text-center text-[#A69B8D] mt-4" role="status">{loadError}</p>}
      {toast && <p className="text-center text-green-800 mt-4">{toast}</p>}
      <div className="grid lg:grid-cols-[1fr_380px] gap-10 mt-10">
        <section className="bg-[#EAE3D8]/60 border border-[#B8AFA3] rounded-[2px] p-5 sm:p-8">
          <div className="flex gap-2 mb-8">{[1,2,3].map(n=><button key={n} onClick={()=>setStep(n)} className={`flex-1 h-1 rounded ${n<=step?"bg-[#8C5E3C]":"bg-[#B8AFA3]"}`}/>)}</div>
          {step===1&&<div><h2 className="text-3xl mb-6">١. الخامة واللون</h2>{picker("MATERIAL",material,o=>setMaterial(o))}</div>}
          {step===2&&<div><h2 className="text-3xl mb-6">٢. العدد والمقاس</h2><p className="mb-3">عدد الخرز</p>{picker("BEAD_COUNT",count,o=>setCount(o))}<p className="mt-6 mb-3">المقاس</p>{picker("BEAD_SIZE",size,o=>setSize(o))}</div>}
          {step===3&&<div><h2 className="text-3xl mb-6">٣. الكركوشة والنقش</h2>{picker("TASSEL",tassel,o=>setTassel(o))}<p className="mt-6 mb-3">النقش</p>{picker("ENGRAVING",engraving,o=>setEngraving(o))}<input value={engravingText} onChange={e=>setEngravingText(e.target.value)} className="w-full mt-5 border border-[#B8AFA3] rounded-[2px] p-3" placeholder="النص المراد نقشـه (اختياري)" /></div>}
          <div className="mt-8 flex justify-between"><button disabled={step===1} onClick={()=>setStep(step-1)} className="outline-btn disabled:opacity-30">السابق</button><button onClick={()=>step<3?setStep(step+1):setReview(true)} className="lux-btn">{step<3?"التالي":"مراجعة التصميم"}</button></div>
        </section>
        <aside className="bg-[#EAE3D8] border border-[#B8AFA3] rounded-[2px] p-7 h-fit"><h3 className="text-3xl">ملخص تصميمك</h3><dl className="mt-6 space-y-3 text-sm"><div className="flex justify-between"><dt>الخامة</dt><dd>{material?.nameAr||"-"}</dd></div><div className="flex justify-between"><dt>العدد والمقاس</dt><dd>{count?.nameAr||"-"} · {size?.nameAr||"-"}</dd></div><div className="flex justify-between"><dt>الكركوشة</dt><dd>{tassel?.nameAr||"-"}</dd></div></dl><div className="border-t border-[#B8AFA3] mt-6 pt-5 flex justify-between items-center"><span>الإجمالي</span><b className="text-xl">{total.toLocaleString("ar-SA")} ر.س</b></div></aside>
      </div>
      {review&&<div className="fixed inset-0 z-50 bg-black/40 grid place-items-center p-4"><section className="w-full max-w-xl bg-[#F4F0E9] rounded-[2px] p-6 relative"><button onClick={()=>setReview(false)} className="absolute left-5 top-5" aria-label="إغلاق"><X/></button><p className="text-[#8C5E3C]">مراجعة التصميم</p><h2 className="text-4xl mb-6">سبحتك المختارة</h2><div className="space-y-3 text-sm">
        {[["السعر الأساسي",base],["الخامة",material?.priceSAR||0],["عدد الخرز",count?.priceSAR||0],["المقاس",size?.priceSAR||0],["الكركوشة",tassel?.priceSAR||0],["النقش",engraving?.priceSAR||0]].map(([label,value])=><div key={String(label)} className="flex justify-between"><span>{label}</span><b>{Number(value).toLocaleString("ar-SA")} ر.س</b></div>)}
        <div className="border-t pt-4 space-y-2"><p><b>الخامة:</b> {material?.nameAr}</p><p><b>عدد الخرز:</b> {count?.nameAr}</p><p><b>المقاس:</b> {size?.nameAr}</p><p><b>الكركوشة:</b> {tassel?.nameAr}</p><p><b>النقش:</b> {engraving?.nameAr}{engravingText?` — ${engravingText}`:""}</p></div>
        <div className="border-t pt-4 flex justify-between text-xl"><b>الإجمالي</b><b>{total.toLocaleString("ar-SA")} ر.س</b></div>
      </div><button onClick={addCustom} className="lux-btn w-full mt-6">أضف التصميم إلى السلة</button></section></div>}
    </div>
  );
}
