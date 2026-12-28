"use client";
import Link from "next/link";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { useCart } from "@/store/cart";

export default function CartDrawer() {
  const { items, isOpen, setOpen, increment, decrement, remove, subtotal } = useCart();
  if (!isOpen) return null;
  return (
    <>
      <button aria-label="إغلاق السلة" onClick={() => setOpen(false)} className="fixed inset-0 bg-black/35 z-40" />
      <aside className="fixed top-0 left-0 h-full w-[min(420px,92vw)] bg-[#F4F0E9] z-50 shadow-2xl p-5 overflow-y-auto" dir="rtl">
        <div className="flex items-center justify-between border-b border-[#B8AFA3] pb-4"><h2 className="text-3xl">سلة التسوق</h2><button onClick={() => setOpen(false)} aria-label="إغلاق"><X /></button></div>
        {items.length === 0 ? <p className="text-center text-[#A69B8D] py-16">السلة فارغة</p> : (
          <>
            <div className="divide-y divide-[#B8AFA3]">
              {items.map((item) => (
                <div key={item.key} className="py-5">
                  <div className="flex gap-3"><div className="w-16 h-16 rounded-[2px] border border-[#D8D0C4] bg-[#EAE3D8] overflow-hidden">{item.image && <img src={item.image} alt="" className="w-full h-full object-cover" />}</div><div className="flex-1"><b>{item.nameAr}</b><p className="text-sm mt-1">{item.unitPrice.toLocaleString("ar-SA")} ر.س</p></div><button onClick={() => remove(item.key)} aria-label="حذف"><Trash2 size={18} /></button></div>
                  <div className="flex items-center gap-3 mt-3"><button onClick={() => decrement(item.key)} className="border rounded-full p-1"><Minus size={14}/></button><span>{item.quantity}</span><button onClick={() => increment(item.key)} className="border rounded-full p-1"><Plus size={14}/></button></div>
                </div>
              ))}
            </div>
            <div className="border-t border-[#B8AFA3] pt-5 flex justify-between text-xl"><b>المجموع الفرعي</b><b>{subtotal().toLocaleString("ar-SA")} ر.س</b></div>
            <Link href="/checkout" onClick={() => setOpen(false)} className="lux-btn block text-center mt-5">إتمام الطلب</Link>
          </>
        )}
      </aside>
    </>
  );
}
