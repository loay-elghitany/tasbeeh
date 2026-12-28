import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const patchSchema = z.object({
  sku: z.string().min(1).optional(), nameAr: z.string().min(1).optional(),
  slug: z.string().min(1).optional(), descriptionAr: z.string().optional(),
  material: z.string().optional(), beadCount: z.coerce.number().int().positive().optional(),
  beadSize: z.string().optional(), beadCut: z.string().optional(),
  weightGrams: z.coerce.number().positive().optional(), tasselType: z.string().optional(),
  basePriceSAR: z.coerce.number().positive().optional(), stock: z.coerce.number().int().nonnegative().optional(),
  isUnique: z.boolean().optional(), isFeatured: z.boolean().optional(),
  images: z.array(z.string()).optional(), videoUrl: z.string().nullable().optional(), categoryId: z.string().optional(),
}).refine((value) => Object.keys(value).length > 0, "At least one field is required");

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!prisma) return NextResponse.json({ error: "DATABASE_URL is not configured" }, { status: 503 });
  const { id } = await context.params;
  const parsed = patchSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: z.prettifyError(parsed.error) }, { status: 400 });
  try { return NextResponse.json(await prisma.product.update({ where: { id }, data: parsed.data })); }
  catch { return NextResponse.json({ error: "تعذر تحديث المنتج" }, { status: 404 }); }
}

export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!prisma) return NextResponse.json({ error: "DATABASE_URL is not configured" }, { status: 503 });
  const { id } = await context.params;
  try { await prisma.product.delete({ where: { id } }); return NextResponse.json({ ok: true }); }
  catch { return NextResponse.json({ error: "تعذر حذف المنتج؛ قد يرتبط بطلبات سابقة" }, { status: 409 }); }
}
