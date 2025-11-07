import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { contentHash } from "@/lib/moderation";

function isAuthorized(req: NextRequest) {
  const auth = req.headers.get("authorization") || "";
  const token = auth.replace("Bearer ", "");
  return token && token === process.env.ADMIN_SECRET;
}

export const POST = async (req: NextRequest, context: { params: Promise<{ id: string }> }) => {
  if (!isAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const numId = Number(id);

  const confession = await prisma.confession.findUnique({ where: { id: numId } });
  if (!confession || confession.status !== "queued") return NextResponse.json({ error: "Not queued" }, { status: 400 });

  await prisma.confession.update({ where: { id: numId }, data: { status: "rejected" } });
  await prisma.moderationAction.create({
    data: {
      itemType: "confession",
      refId: numId,
      action: "reject",
      reasonCode: "moderator_reject",
      notes: "",
      hashBefore: contentHash(confession.text),
    }
  });

  return NextResponse.json({ ok: true });
};
