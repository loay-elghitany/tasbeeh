import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  orderStatus: z.enum(["NEW","CONFIRMED","SHIPPED","DELIVERED","CANCELLED","RETURNED"]).optional(),
  trackingNumber: z.string().nullable().optional(),
  paymentStatus: z.enum(["PENDING","PAID","FAILED","REFUNDED"]).optional(),
  paymentAction: z.enum(["approve","reject"]).optional(),
}).refine(v => Object.keys(v).length > 0);

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!prisma) return NextResponse.json({ error: "DATABASE_URL is not configured" }, { status: 503 });
  const { id } = await context.params;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: z.prettifyError(parsed.error) }, { status: 400 });
  const { paymentAction, ...data } = parsed.data;
  if (paymentAction) data.paymentStatus = paymentAction === "approve" ? "PAID" : "FAILED";
  try { return NextResponse.json(await prisma.order.update({ where: { id }, data })); }
  catch { return NextResponse.json({ error: "تعذر تحديث الطلب" }, { status: 404 }); }
}
