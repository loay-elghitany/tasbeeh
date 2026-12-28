import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  if (!prisma) return NextResponse.json({ error: "DATABASE_URL is not configured" }, { status: 503 });
  return NextResponse.json(await prisma.abandonedCart.findMany({ orderBy: { createdAt: "desc" } }));
}
