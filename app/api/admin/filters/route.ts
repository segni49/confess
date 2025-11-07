import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET: Fetch moderation filters
export async function GET() {
  // For now, store filters in Config table under key 'moderation.filters'
  const config = await prisma.config.findUnique({ where: { key: "moderation.filters" } });
  return NextResponse.json({ filters: config?.value ?? "[]" });
}

// POST: Update moderation filters
export async function POST(req: NextRequest) {
  const { filters } = await req.json();
  if (typeof filters !== "string") {
    return NextResponse.json({ error: "Invalid filters format" }, { status: 400 });
  }
  await prisma.config.upsert({
    where: { key: "moderation.filters" },
    update: { value: filters },
    create: { key: "moderation.filters", value: filters },
  });
  return NextResponse.json({ success: true });
}
