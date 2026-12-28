import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.record(z.string(), z.string());

export async function GET() {
  if (!prisma) return NextResponse.json({ error: "DATABASE_URL is not configured" }, { status: 503 });
  const settings = await prisma.storeSetting.findMany();
  return NextResponse.json(Object.fromEntries(settings.map((setting) => [setting.key, setting.value])));
}

export async function PUT(request: NextRequest) {
  if (!prisma) return NextResponse.json({ error: "DATABASE_URL is not configured" }, { status: 503 });
  const db = prisma;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: z.prettifyError(parsed.error) }, { status: 400 });
  await db.$transaction(Object.entries(parsed.data).map(([key, value]) =>
    db.storeSetting.upsert({ where: { key }, update: { value }, create: { key, value } })
  ));
  return NextResponse.json({ ok: true });
}
