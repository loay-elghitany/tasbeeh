import SafeImage from "@/components/SafeImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle } from "lucide-react";
import Header from "@/components/Header";
import { prisma } from "@/lib/prisma";
import ProductEvents from "@/components/ProductEvents";
import AddToCartButton from "@/components/AddToCartButton";
import Footer from "@/components/Footer";

export const instant = false;

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!prisma) {
    return (
      <main>
        <Header />
        <p className="container py-16 text-center text-[#A69B8D]" role="status">جاري الاتصال بالمتجر، أعد تحديث الصفحة</p>
      </main>
    );
  }

  let product;
  try {
    product = await prisma.product.findUnique({ where: { slug } });
  } catch (error) {
    console.error("Unable to load product:", error);
    return (
      <main>
        <Header />
        <p className="container py-16 text-center text-[#A69B8D]" role="status">جاري الاتصال بالمتجر، أعد تحديث الصفحة</p>
      </main>
    );
  }
  if (!product) notFound();
  const primaryImage = product.images[0] || "/placeholder.svg";
  return (
    <main>
      <ProductEvents name={product.nameAr} id={product.id} price={product.basePriceSAR} currency="SAR" />
      <Header />
      <div className="container py-8 sm:py-14">
        <div className="grid lg:grid-cols-[1.1fr_.9fr] gap-10">
          <div className="grid grid-cols-1 sm:grid-cols-[72px_1fr] gap-3">
            <div className="order-2 flex gap-2 overflow-x-auto sm:order-1 sm:flex-col">
              {[primaryImage, ...product.images.slice(1,4)].filter((image,index,array)=>Boolean(image)&&array.indexOf(image)===index).map((image, index) => (
                <div key={`${image}-${index}`} className="relative aspect-square w-16 shrink-0 overflow-hidden border border-[#D8D0C4] bg-[#EAE3D8] sm:w-full"><SafeImage src={image} alt="" fill className="object-cover" /></div>
              ))}
            </div>
            <div className="order-1 relative aspect-square overflow-hidden border border-[#D8D0C4] bg-[#EAE3D8] sm:order-2"><SafeImage src={primaryImage} alt={product.nameAr} fill priority className="object-cover" /></div>
          </div>
          <div className="lg:sticky lg:top-8 self-start">
            <p className="font-sans text-sm tracking-[0.18em] text-[#A69B8D]">TASBEEH · {product.sku}</p>
            <h1 className="text-5xl mt-3">{product.nameAr}</h1>
            {product.isUnique && product.stock === 1 && <p className="mt-4 inline-block bg-[#EAE3D8] border border-[#D8D0C4] text-sm px-4 py-2 rounded-[2px]">قطعة فريدة — متوفر حبة واحدة فقط</p>}
            {product.stock === 0 && <p className="mt-4 inline-block bg-red-50 text-red-800 text-sm px-4 py-2 rounded-full">نفدت الكمية</p>}
            <p className="text-2xl font-semibold mt-6">{product.basePriceSAR.toLocaleString("ar-SA")} ر.س</p>
            <div className="mt-8 border-y border-[#B8AFA3] py-5 grid grid-cols-2 gap-y-5 text-sm">
              <div><span className="block text-[#A69B8D]">الخامة</span><b>{product.material}</b></div>
              <div><span className="block text-[#A69B8D]">عدد الخرز</span><b>{product.beadCount}</b></div>
              <div><span className="block text-[#A69B8D]">المقاس والشكل</span><b>{product.beadSize} · {product.beadCut}</b></div>
              <div><span className="block text-[#A69B8D]">الوزن والكركوشة</span><b>{product.weightGrams} جم · {product.tasselType}</b></div>
            </div>
            <div className="mt-6 space-y-4">
              <label className="flex gap-3 items-center"><input type="checkbox" /> اجعلها هدية</label>
              <select className="w-full border border-[#B8AFA3] bg-transparent rounded-none p-3"><option>علبة قياسية — مجانية</option><option>علبة خشبية — 80 ر.س</option><option>علبة مخملية — 120 ر.س</option></select>
              <input className="w-full border border-[#B8AFA3] bg-transparent rounded-none p-3" placeholder="رسالة بطاقة الإهداء" />
            </div>
            <AddToCartButton name={product.nameAr} id={product.id} price={product.basePriceSAR} image={primaryImage} showQuantity mobileSticky />
            <Link href={`/checkout?productId=${product.id}`} className="lux-btn block text-center mt-3">اطلب الآن</Link>
          </div>
        </div>
      </div>
      <Footer />
      <a href={`https://wa.me/966500000000?text=${encodeURIComponent(`مرحبًا، أرغب في منتج تسبيح TASBEEH: ${product.nameAr} — ${product.sku}`)}`} className="fixed left-5 bottom-24 z-20 bg-[#25D366] text-white p-4 rounded-full shadow-lg sm:bottom-5" aria-label="واتساب"><MessageCircle /></a>
    </main>
  );
}
