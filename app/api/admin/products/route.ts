import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const productSchema = z.object({
  sku: z.string().min(1), nameAr: z.string().min(1), slug: z.string().min(1),
  descriptionAr: z.string().default(""), material: z.string().min(1),
  beadCount: z.coerce.number().int().positive(), beadSize: z.string().min(1),
  beadCut: z.string().min(1), weightGrams: z.coerce.number().positive(),
  tasselType: z.string().min(1), basePriceSAR: z.coerce.number().positive(),
  stock: z.coerce.number().int().nonnegative(), isUnique: z.boolean().default(false),
  isFeatured: z.boolean().default(false), images: z.array(z.string()).default([]),
  videoUrl: z.string().nullable().optional(), categoryId: z.string().min(1),
});

export async function GET() {
  if (!prisma) return NextResponse.json({ error: "DATABASE_URL is not configured" }, { status: 503 });
  return NextResponse.json(await prisma.product.findMany({ include: { category: true }, orderBy: { createdAt: "desc" } }));
}

export async function POST(request: NextRequest) {
  if (!prisma) return NextResponse.json({ error: "DATABASE_URL is not configured" }, { status: 503 });
  const parsed = productSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: z.prettifyError(parsed.error) }, { status: 400 });
  try {
    const product = await prisma.product.create({ data: parsed.data });
    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "تعذر إنشاء المنتج؛ تحقق من القيم والسكيما" }, { status: 409 });
  }
}
