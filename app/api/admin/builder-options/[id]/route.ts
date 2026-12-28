import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  nameAr: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  priceSAR: z.coerce.number().nonnegative().optional(),
  imageUrl: z.string().nullable().optional(),
  colorHex: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.coerce.number().int().optional(),
}).refine(v => Object.keys(v).length > 0);

export async function PATCH(request: NextRequest, context: { params: Promise<{id:string}> }) {
  if (!prisma) return NextResponse.json({ error:"DATABASE_URL is not configured" }, {status:503});
  const {id}=await context.params;
  const parsed=schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({error:z.prettifyError(parsed.error)},{status:400});
  try { const option=await prisma.builderOption.update({where:{id},data:parsed.data}); return NextResponse.json({...option,priceSAR:Number(option.priceSAR)}); }
  catch { return NextResponse.json({error:"تعذر تحديث الخيار"},{status:404}); }
}

export async function DELETE(_request: NextRequest, context: { params: Promise<{id:string}> }) {
  if (!prisma) return NextResponse.json({error:"DATABASE_URL is not configured"},{status:503});
  const {id}=await context.params;
  await prisma.builderOption.delete({where:{id}});
  return NextResponse.json({ok:true});
}
