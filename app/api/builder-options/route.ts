import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  if (!prisma) return NextResponse.json({ error: "DATABASE_URL is not configured" }, { status: 503 });
  try {
    const options = await prisma.builderOption.findMany({ where: { isActive: true }, orderBy: [{ group: "asc" }, { sortOrder: "asc" }] });
    return NextResponse.json(options.map((option) => ({ ...option, priceSAR: Number(option.priceSAR) })));
  } catch (error) {
    console.error("Unable to load builder options:", error);
    return NextResponse.json({ error: "Database temporarily unavailable" }, { status: 503 });
  }
}
