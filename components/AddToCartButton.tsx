"use client";
import { trackPixel } from "@/lib/pixels";
import { useCart } from "@/store/cart";
import { useState } from "react";

export default function AddToCartButton({ name, id, price, image, currency = "SAR", showQuantity = false, mobileSticky = false }: { name: string; id: string; price: number; image?: string; currency?: string; showQuantity?: boolean; mobileSticky?: boolean }) {
  const add = useCart((state) => state.add);
  const [toast,setToast]=useState(false);
  const [quantity,setQuantity]=useState(1);
  return (
    <div className={mobileSticky ? "fixed inset-x-0 bottom-0 z-30 border-t border-[#B8AFA3] bg-[#F4F0E9] p-3 sm:static sm:border-0 sm:bg-transparent sm:p-0" : ""}>
    {showQuantity && (
      <div className="mb-3 flex h-12 w-full items-center justify-between border border-[#B8AFA3]">
        <button type="button" className="h-full w-12 text-xl" onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="تقليل الكمية">−</button>
        <span className="font-sans">{quantity}</span>
        <button type="button" className="h-full w-12 text-xl" onClick={() => setQuantity((value) => value + 1)} aria-label="زيادة الكمية">+</button>
      </div>
    )}
    <button
      type="button"
      onClick={() => { for (let i=0;i<quantity;i++) add({ key:`product-${id}`, productId:id, nameAr:name, image, unitPrice:price }); trackPixel("AddToCart", { content_name: name, content_ids: id, value: price * quantity, currency }); setToast(true); setTimeout(()=>setToast(false),2200); }}
      className="lux-btn w-full mt-4"
    >
      أضف إلى السلة
    </button>
    {toast && <p className="text-green-800 text-sm text-center mt-2">تمت الإضافة إلى السلة ✓</p>}
    </div>
  );
}
