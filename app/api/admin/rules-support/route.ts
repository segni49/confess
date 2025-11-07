import { NextRequest, NextResponse } from "next/server";
import { getConfig, setConfig } from "@/lib/config";

function isAuthorized(req: NextRequest) {
  const auth = req.headers.get("authorization") || "";
  const token = auth.replace("Bearer ", "");
  return token && token === process.env.ADMIN_SECRET;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const rules = await getConfig("rules_text");
  const support = await getConfig("support_text");
  return NextResponse.json({ rules, support });
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { rules, support } = await req.json();
  if (typeof rules === "string") await setConfig("rules_text", rules);
  if (typeof support === "string") await setConfig("support_text", support);
  return NextResponse.json({ ok: true });
}
