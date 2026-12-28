"use client";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import { trackPixel } from "@/lib/pixels";
import { useCart } from "@/store/cart";
import Footer from "@/components/Footer";

export default function CheckoutPage() {
  return <Suspense fallback={<main className="min-h-screen" />}><Checkout /></Suspense>;
}

function Checkout() {
  const searchParams = useSearchParams();
  const router=useRouter();
  const cart=useCart();
  const [country,setCountry]=useState("السعودية");
  const [phone,setPhone]=useState("");
  const [name,setName]=useState("");
  const [city,setCity]=useState("");
  const [address,setAddress]=useState("");
  const [message,setMessage]=useState("");
  const [receiptUrl,setReceiptUrl]=useState("");
  const egypt=country==="مصر";
  useEffect(() => { trackPixel("InitiateCheckout", { currency: egypt ? "EGP" : "SAR" }); }, [egypt]);

  async function uploadReceipt(file: File) {
    const form = new FormData();
    form.set("file", file);
    const response = await fetch("/api/upload", { method: "POST", body: form });
    const data = await response.json();
    if (!response.ok) { setMessage(data.error || "تعذر رفع الإيصال"); return; }
    setReceiptUrl(data.url);
  }

  async function saveAbandoned() {
    if (phone.trim().length < 6) return;
    await fetch("/api/abandoned-carts",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({customerPhone:phone,customerName:name,cartJson:{productId:searchParams.get("productId")}})});
  }
  async function submit(event:FormEvent) {
    event.preventDefault();
    const cartItems=cart.items;
    if (!cartItems.length) { setMessage("السلة فارغة"); return; }
    const response=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
      customerName:name,customerPhone:phone,country,city,address,currency:egypt?"EGP":"SAR",paymentMethod:egypt?"COD":"CARD",receiptUrl:receiptUrl || null,
      items:cartItems.map(item=>item.customConfigJson ? {quantity:item.quantity,customConfigJson:item.customConfigJson} : {productId:item.productId,quantity:item.quantity}),
    })});
    const data=await response.json();
    if (response.ok) {
      setMessage(`تم إنشاء الطلب ${data.orderNumber}`);
      trackPixel("Purchase", { value: data.totalAmount, currency: data.currency, orderNumber: data.orderNumber });
      cart.clear();
      router.replace(`/order-confirmation/${encodeURIComponent(data.orderNumber)}?value=${data.totalAmount}&currency=${data.currency}`);
    } else setMessage(data.error || "تعذر إنشاء الطلب");
  }
  return (
    <main><Header /><form onSubmit={submit} className="container py-10">
      <h1 className="text-4xl mb-8">إتمام الطلب</h1>
      <div className="grid lg:grid-cols-[1fr_360px] gap-8">
        <div className="space-y-6">
          <section className="bg-[#EAE3D8]/60 border border-[#B8AFA3] rounded-[2px] p-5 sm:p-7"><h2 className="text-2xl mb-5">بيانات التوصيل</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <input value={name} onChange={e=>setName(e.target.value)} required className="border border-[#B8AFA3] bg-transparent p-3 rounded-[2px]" placeholder="الاسم الكامل" />
              <input value={phone} onChange={e=>setPhone(e.target.value)} onBlur={saveAbandoned} required className="border border-[#B8AFA3] bg-transparent p-3 rounded-[2px]" placeholder="رقم واتساب مع مفتاح الدولة" />
              <select value={country} onChange={e=>setCountry(e.target.value)} className="border border-[#B8AFA3] bg-transparent p-3 rounded-[2px]"><option>السعودية</option><option>الإمارات</option><option>الكويت</option><option>قطر</option><option>مصر</option></select>
              <input value={city} onChange={e=>setCity(e.target.value)} required className="border border-[#B8AFA3] bg-transparent p-3 rounded-[2px]" placeholder="المدينة" />
              <textarea value={address} onChange={e=>setAddress(e.target.value)} required className="sm:col-span-2 border border-[#B8AFA3] bg-transparent p-3 rounded-[2px]" placeholder="العنوان التفصيلي" />
            </div>
          </section>
          <section className="bg-[#EAE3D8]/60 border border-[#B8AFA3] rounded-[2px] p-5 sm:p-7"><h2 className="text-2xl mb-5">طريقة الدفع</h2>{egypt ? <div className="space-y-3"><label className="flex gap-3 p-4 border border-[#B8AFA3] rounded-[2px]"><input type="radio" name="pay" defaultChecked /> الدفع عند الاستلام</label><label className="flex gap-3 p-4 border border-[#B8AFA3] rounded-[2px]"><input type="radio" name="pay" /> تحويل InstaPay / فودافون كاش</label><label className="block text-sm">إيصال التحويل (حتى 5 ميغابايت)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>e.target.files?.[0] && uploadReceipt(e.target.files[0])} className="block mt-2" /></label>{receiptUrl && <p className="text-sm text-green-700">تم رفع الإيصال</p>}</div> : <div className="grid sm:grid-cols-2 gap-3">{["Apple Pay","مدى","بطاقة ائتمان","تابي / تمارا"].map(x=><label key={x} className="p-4 border border-[#B8AFA3] rounded-[2px] flex gap-3"><input type="radio" name="pay" />{x}</label>)}</div>}</section>
        </div>
        <aside className="bg-[#EAE3D8] rounded-[2px] border border-[#B8AFA3] p-6 h-fit"><h2 className="text-2xl">ملخص الطلب</h2><div className="space-y-3 my-5">{cart.items.map(item=><div key={item.key} className="flex justify-between text-sm"><span>{item.nameAr} × {item.quantity}</span><b>{(item.unitPrice*item.quantity).toLocaleString("ar-SA")} ر.س</b></div>)}</div><div className="border-t border-[#B8AFA3] pt-4 flex justify-between"><b>الإجمالي</b><b>{cart.subtotal().toLocaleString("ar-SA")} ر.س</b></div><button type="submit" className="lux-btn w-full mt-6">تأكيد الطلب</button>{message && <p className="text-sm mt-3 text-center">{message}</p>}</aside>
      </div>
    </form><Footer /></main>
  );
}
