export type Product = {
  slug: string;
  sku: string;
  name: string;
  material: string;
  beadCount: number;
  beadSize: string;
  price: number;
  image: string;
  unique?: boolean;
};

export const products: Product[] = [
  { slug: "amber-imperial", sku: "WIQ-AM-001", name: "كهرمان إمبريال", material: "كهرمان طبيعي", beadCount: 33, beadSize: "10 مم", price: 1850, image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=85", unique: true },
  { slug: "bakelite-honey", sku: "WIQ-BK-014", name: "بكلايت عسلي", material: "بكلايت طبيعي", beadCount: 99, beadSize: "8 مم", price: 920, image: "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=900&q=85" },
  { slug: "black-yusr", sku: "WIQ-YS-022", name: "يسر أسود ملكي", material: "يسر", beadCount: 66, beadSize: "12 مم", price: 760, image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=85" },
  { slug: "oud-noir", sku: "WIQ-OD-009", name: "عود نوار", material: "عود طبيعي", beadCount: 33, beadSize: "10 مم", price: 1280, image: "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?auto=format&fit=crop&w=900&q=85" },
  { slug: "faturan-night", sku: "WIQ-FT-031", name: "فاتوران ليل", material: "فاتوران", beadCount: 45, beadSize: "10 مم", price: 1450, image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=85" },
  { slug: "agate-green", sku: "WIQ-AG-018", name: "عقيق أخضر زمردي", material: "عقيق", beadCount: 33, beadSize: "12 مم", price: 680, image: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=900&q=85" },
  { slug: "amber-sunrise", sku: "WIQ-AM-042", name: "كهرمان شروق", material: "كهرمان طبيعي", beadCount: 66, beadSize: "10 مم", price: 2100, image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85" },
  { slug: "yusr-sandal", sku: "WIQ-YS-055", name: "يسر سِندل", material: "يسر", beadCount: 99, beadSize: "8 مم", price: 890, image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=85" },
];
