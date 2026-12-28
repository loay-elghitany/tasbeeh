import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required to seed the database");
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main() {
  const categories = [
    ["كهرمان", "amber"], ["بكلايت", "bakelite"], ["يسر", "yusr"],
    ["عود", "oud"], ["فاتوران", "faturan"], ["عقيق", "agate"],
  ];
  for (const [nameAr, slug] of categories) {
    await prisma.category.upsert({ where: { slug }, update: { nameAr }, create: { nameAr, slug, imageUrl: `/categories/${slug}.jpg` } });
  }

  const seed = [
    ["WIQ-AM-001","كهرمان إمبريال","amber-imperial","كهرمان طبيعي",33,"10 مم","دائري",85,"فضة عيار 925",1850,true,true,"amber"],
    ["WIQ-BK-014","بكلايت عسلي","bakelite-honey","بكلايت طبيعي",99,"8 مم","برميلي",92,"حرير فاخر",920,false,true,"bakelite"],
    ["WIQ-YS-022","يسر أسود ملكي","black-yusr","يسر",66,"12 مم","كبسولي",110,"فضة عيار 925",760,false,true,"yusr"],
    ["WIQ-OD-009","عود نوار","oud-noir","عود طبيعي",33,"10 مم","دائري",78,"فضة مطلية",1280,false,false,"oud"],
    ["WIQ-FT-031","فاتوران ليل","faturan-night","فاتوران",45,"10 مم","برميلي",88,"حرير فاخر",1450,false,true,"faturan"],
    ["WIQ-AG-018","عقيق أخضر زمردي","agate-green","عقيق",33,"12 مم","دائري",96,"فضة عيار 925",680,false,false,"agate"],
    ["WIQ-AM-042","كهرمان شروق","amber-sunrise","كهرمان طبيعي",66,"10 مم","دائري",102,"فضة عيار 925",2100,false,true,"amber"],
    ["WIQ-YS-055","يسر سِندل","yusr-sandal","يسر",99,"8 مم","كبسولي",75,"حرير فاخر",890,false,false,"yusr"],
  ] as const;
  const seedImages: Record<string, string> = {
    amber: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=85",
    bakelite: "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=900&q=85",
    yusr: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=85",
    oud: "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?auto=format&fit=crop&w=900&q=85",
    faturan: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=85",
    agate: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=900&q=85",
  };

  for (const [sku,nameAr,slug,material,beadCount,beadSize,beadCut,weightGrams,tasselType,basePriceSAR,isUnique,isFeatured,categorySlug] of seed) {
    const category = await prisma.category.findUniqueOrThrow({ where: { slug: categorySlug } });
    await prisma.product.upsert({
      where: { sku }, update: { images: [seedImages[categorySlug]] }, create: {
        sku, nameAr, slug, descriptionAr: "قطعة مختارة بعناية من تشكيلة وِقَار الفاخرة.",
        material, beadCount, beadSize, beadCut, weightGrams, tasselType, basePriceSAR,
        stock: isUnique ? 1 : 12, isUnique, isFeatured, images: [seedImages[categorySlug]], categoryId: category.id,
      },
    });
  }

  const adminEmail = (process.env.ADMIN_EMAIL || "admin@wiqar.local").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "WiqarAdmin!2026";
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: "ADMIN", passwordHash: await hash(adminPassword, 12) },
    create: { email: adminEmail, passwordHash: await hash(adminPassword, 12), role: "ADMIN" },
  });

  await prisma.storeSetting.createMany({ data: [
    { key: "WHATSAPP_NUMBER", value: "966500000000" },
    { key: "SAR_TO_EGP", value: "13" },
    { key: "META_PIXEL_ID", value: "" },
    { key: "TIKTOK_PIXEL_ID", value: "" },
  ], skipDuplicates: true });

  if (await prisma.builderOption.count() === 0) {
    const options: Array<[string,string,number,number]> = [
      ["MATERIAL","كهرمان",300,1],["MATERIAL","فاتوران",220,2],["MATERIAL","يسر",180,3],["MATERIAL","عود طبيعي",260,4],["MATERIAL","بكلايت",120,5],
      ["BEAD_COUNT","33 خرزة",0,1],["BEAD_COUNT","45 خرزة",80,2],["BEAD_COUNT","66 خرزة",150,3],["BEAD_COUNT","99 خرزة",280,4],
      ["BEAD_SIZE","8 ملم",0,1],["BEAD_SIZE","10 ملم",90,2],["BEAD_SIZE","12 ملم",180,3],
      ["TASSEL","كركوشة حرير",80,1],["TASSEL","كركوشة فضة عيار 925",260,2],["TASSEL","طربزونة نحاس مطلي",140,3],
      ["ENGRAVING","بدون نقش",0,1],["ENGRAVING","نقش اسم بالليزر",120,2],["ENGRAVING","إضافة فاصل فضة محفور",220,3],
    ];
    await prisma.builderOption.createMany({ data: options.map(([group,nameAr,priceSAR,sortOrder]) => ({group,nameAr,priceSAR,sortOrder})) });
  }
}

main()
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
