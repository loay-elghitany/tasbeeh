import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  customerPhone: z.string().min(6),
  customerName: z.string().optional(),
  cartJson: z.unknown().optional(),
});

export async function POST(request: NextRequest) {
  if (!prisma) return NextResponse.json({ error: "DATABASE_URL is not configured" }, { status: 503 });
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "رقم الهاتف غير صالح" }, { status: 400 });
  const existing = await prisma.abandonedCart.findFirst({ where: { customerPhone: parsed.data.customerPhone, recovered: false } });
  if (existing) {
    await prisma.abandonedCart.update({ where: { id: existing.id }, data: {
      customerName: parsed.data.customerName,
      cartJson: (parsed.data.cartJson ?? existing.cartJson ?? {}) as object,
    } });
  } else {
    await prisma.abandonedCart.create({ data: {
      customerPhone: parsed.data.customerPhone,
      customerName: parsed.data.customerName,
      cartJson: (parsed.data.cartJson ?? {}) as object,
    } });
  }
  return NextResponse.json({ ok: true });
}
