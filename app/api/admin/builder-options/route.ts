import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  group: z.enum(["MATERIAL","BEAD_COUNT","BEAD_SIZE","TASSEL","ENGRAVING"]),
  nameAr: z.string().min(1),
  description: z.string().nullable().optional(),
  priceSAR: z.coerce.number().nonnegative(),
  imageUrl: z.string().nullable().optional(),
  colorHex: z.string().nullable().optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});

export async function GET() {
  if (!prisma) return NextResponse.json({ error: "DATABASE_URL is not configured" }, { status: 503 });
  const options = await prisma.builderOption.findMany({ orderBy: [{ group:"asc" },{sortOrder:"asc"}] });
  return NextResponse.json(options.map((option) => ({ ...option, priceSAR: Number(option.priceSAR) })));
}

export async function POST(request: NextRequest) {
  if (!prisma) return NextResponse.json({ error: "DATABASE_URL is not configured" }, { status: 503 });
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: z.prettifyError(parsed.error) }, { status: 400 });
  const option = await prisma.builderOption.create({ data: parsed.data });
  return NextResponse.json({ ...option, priceSAR: Number(option.priceSAR) }, { status: 201 });
}
