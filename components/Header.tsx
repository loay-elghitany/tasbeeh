"use client";
import Link from "next/link";
import { Menu, Search, ShoppingBag } from "lucide-react";
import { useCart } from "@/store/cart";
import CartDrawer from "@/components/CartDrawer";
import BrandLogo from "@/components/BrandLogo";

export default function Header() {
  const { items, setOpen } = useCart();
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  return (
    <>
      <div className="bg-[#231C18] text-[#F4F0E9] text-center text-[10px] sm:text-xs py-2 px-3 tracking-[0.18em]">
        CRAFTED IN EGYPT <span className="mx-2">|</span> شحن سريع لدول الخليج ومصر
      </div>
      <header className="border-b border-[#B8AFA3] bg-[#F4F0E9]/95">
        <div className="container h-24 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
          <button className="sm:hidden" aria-label="القائمة"><Menu size={22} /></button>
          <nav className="hidden sm:flex gap-6 text-sm justify-start">
            <Link href="/#collection">المجموعة</Link>
            <Link href="/builder">صمّم سبحتك</Link>
          </nav>
          <BrandLogo compact />
          <div className="flex items-center justify-end gap-4">
            <select aria-label="المنطقة والعملة" className="hidden md:block max-w-24 bg-transparent text-sm border-0">
              <option>SAR السعودية</option><option>AED الإمارات</option><option>KWD الكويت</option><option>QAR قطر</option><option>EGP مصر</option>
            </select>
            <button aria-label="البحث"><Search size={20} /></button>
            <button onClick={() => setOpen(true)} aria-label="السلة" className="relative"><ShoppingBag size={20} />{count > 0 && <span className="absolute -top-2 -right-2 bg-[#8C5E3C] text-white min-w-4 h-4 text-[10px] grid place-items-center">{count}</span>}</button>
          </div>
        </div>
      </header>
      <CartDrawer />
    </>
  );
}
