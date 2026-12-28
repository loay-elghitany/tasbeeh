import Image from "next/image";
import Link from "next/link";
import { Gem, Gift, ShieldCheck, Truck } from "lucide-react";
import Header from "@/components/Header";
import SafeImage from "@/components/SafeImage";
import AddToCartButton from "@/components/AddToCartButton";
import { prisma } from "@/lib/prisma";
import Footer from "@/components/Footer";

export const instant = false;

export default async function Home() {
  let categories: Awaited<ReturnType<NonNullable<typeof prisma>["category"]["findMany"]>> = [];
  let products: Awaited<ReturnType<NonNullable<typeof prisma>["product"]["findMany"]>> = [];
  let databaseUnavailable = false;

  if (prisma) {
    try {
      [categories, products] = await Promise.all([
        prisma.category.findMany({ orderBy: { nameAr: "asc" } }),
        prisma.product.findMany({ where: { isFeatured: true }, include: { category: true }, take: 8, orderBy: { createdAt: "desc" } }),
      ]);
    } catch (error) {
      databaseUnavailable = true;
      console.error("Unable to load storefront:", error);
    }
  } else {
    databaseUnavailable = true;
  }

  return (
    <main>
      <Header />
      {databaseUnavailable && <p className="bg-[#EAE3D8] px-4 py-3 text-center text-sm text-[#A69B8D]" role="status">جاري الاتصال بالمتجر، أعد تحديث الصفحة</p>}
      <section className="relative min-h-[620px] sm:min-h-[720px] flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#231C18_0%,#231C18cc_45%,#231C1800_100%)] z-10" />
        <Image src="https://images.unsplash.com/photo-1584302179602-e4c3d3fd629d?auto=format&fit=crop&w=1800&q=90" alt="سبحة فاخرة" fill priority className="object-cover" />
        <div className="container relative z-20 text-[#F4F0E9] py-20">
          <p className="mb-4 tracking-[.28em] text-[10px] sm:text-xs">تسبيح | TASBEEH · CRAFTED IN EGYPT</p>
          <h1 className="text-5xl sm:text-7xl max-w-xl leading-tight">هدوءٌ يصنعه<br />الإتقان المصري</h1>
          <p className="mt-5 max-w-lg text-lg text-white/85">قطع مختارة بعناية، تُصاغ لتبقى عبر الأجيال.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="#collection" className="lux-btn">تسوّق المجموعة</Link>
            <Link href="/builder" className="outline-btn !text-white !border-white/60">صمّم سبحتك</Link>
          </div>
        </div>
      </section>

      <section className="container py-16">
        <div className="mb-8"><p className="text-[#8C5E3C] text-sm">استكشف براعتنا</p><h2 className="text-4xl mt-2">تسوّق حسب الخامة</h2></div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {categories.map((category) => (
            <Link key={category.id} href="#collection" className="group bg-[#EAE3D8] rounded-[2px] border border-[#D8D0C4] p-5 text-center aspect-[4/5] flex flex-col justify-end">
              <div className="mx-auto mb-auto w-20 h-20 rounded-full bg-gradient-to-br from-[#D8C39B] to-[#6C5540] shadow-inner" />
              <span className="text-lg font-semibold">{category.nameAr}</span>
            </Link>
          ))}
        </div>
      </section>

      <section id="collection" className="bg-[#EAE3D8] py-16">
        <div className="container">
          <div className="text-center mb-10"><p className="text-[#8C5E3C]">مختارات تسبيح | TASBEEH</p><h2 className="text-4xl mt-2">الأكثر طلبًا</h2></div>
          {products.length === 0 ? <p className="text-center text-[#A69B8D]">لا توجد منتجات مميزة حاليًا.</p> :
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {products.map((product) => (
              <div key={product.id} className="group">
                <Link href={`/products/${product.slug}`}>
                <div className="relative aspect-[4/5] overflow-hidden rounded-[2px] border border-[#D8D0C4] bg-[#EAE3D8]">
                  <SafeImage src={product.images[0] || "/placeholder.svg"} alt={product.nameAr} fill sizes="(max-width:640px) 50vw, 25vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  {product.isUnique && <span className="absolute top-3 right-3 bg-[#F4F0E9] text-xs px-3 py-1.5">قطعة واحدة فقط</span>}
                </div>
                <div className="pt-4"><p className="text-sm text-[#A69B8D]">{product.material} · {product.beadCount} خرزة</p><h3 className="text-xl mt-1">{product.nameAr}</h3><p className="mt-2 font-semibold">{product.basePriceSAR.toLocaleString("ar-SA")} ر.س</p></div>
                </Link>
                <AddToCartButton name={product.nameAr} id={product.id} price={product.basePriceSAR} image={product.images[0]} />
              </div>
            ))}
          </div>}
        </div>
      </section>
      <section className="container py-16"><div className="bg-[#231C18] text-[#F4F0E9] rounded-[2px] p-8 sm:p-14 flex flex-col sm:flex-row items-center justify-between gap-8"><div><p className="text-[#B8AFA3]">بتصميمك أنت</p><h2 className="text-4xl mt-2">اصنع سبحتك الوحيدة</h2><p className="mt-3 text-white/70">اختر الخامة والحجم والكركوشة بكل سهولة.</p></div><Link href="/builder" className="bg-[#F4F0E9] text-[#231C18] px-7 py-3 rounded-[2px] whitespace-nowrap">ابدأ التصميم</Link></div></section>
      <section className="border-y border-[#B8AFA3]"><div className="container grid grid-cols-2 lg:grid-cols-4 py-8 gap-6">{[[ShieldCheck,"ضمان الأصالة"],[Gift,"تغليف فاخر للهدايا"],[Truck,"شحن مؤمّن"],[Gem,"دعم واتساب مباشر"]].map(([Icon,title]: any)=><div key={title as string} className="flex items-center gap-3 justify-center text-sm"><Icon size={22} strokeWidth={1.4}/><span>{title as string}</span></div>)}</div></section>
      <Footer />
    </main>
  );
}
