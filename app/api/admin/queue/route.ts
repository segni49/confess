"use server";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";


function isAuthorized(req: NextRequest) {
  const auth = req.headers.get("authorization") || "";
  const token = auth.replace("Bearer ", "");
  return token && token === process.env.ADMIN_SECRET;
}

export const GET = async (req: NextRequest) => {
  if (!isAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const items = await prisma.moderationQueue.findMany({ orderBy: { id: "desc" }, take: 100 });
  return NextResponse.json({ items });
};

// POST: moderation actions (approve, reject, redact)
export const POST = async (req: NextRequest) => {
  if (!isAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { action, id, redactedText } = await req.json();
  if (!id || !action) return NextResponse.json({ error: "Missing id or action" }, { status: 400 });
  const queueItem = await prisma.moderationQueue.findUnique({ where: { id } });
  if (!queueItem) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Determine if item is confession or comment
  const { itemType, refId } = queueItem;
  if (action === "approve") {
    if (itemType === "confession") {
      await prisma.confession.update({ where: { id: refId }, data: { status: "PUBLISHED" } });
    } else if (itemType === "comment") {
      await prisma.comment.update({ where: { id: refId }, data: { status: "PUBLISHED" } });
    }
    await prisma.moderationQueue.delete({ where: { id } });
    await prisma.moderationAction.create({
      data: {
        itemType,
        refId,
        action: "approve",
        reasonCode: queueItem.reason,
        hashBefore: queueItem.hash,
        createdAt: new Date(),
      },
    });
    return NextResponse.json({ success: true });
  }
  if (action === "reject") {
    if (itemType === "confession") {
      await prisma.confession.update({ where: { id: refId }, data: { status: "REJECTED" } });
    } else if (itemType === "comment") {
      await prisma.comment.update({ where: { id: refId }, data: { status: "REJECTED" } });
    }
    await prisma.moderationQueue.delete({ where: { id } });
    await prisma.moderationAction.create({
      data: {
        itemType,
        refId,
        action: "reject",
        reasonCode: queueItem.reason,
        hashBefore: queueItem.hash,
        createdAt: new Date(),
      },
    });
    return NextResponse.json({ success: true });
  }
  if (action === "redact") {
    if (!redactedText) return NextResponse.json({ error: "Missing redactedText" }, { status: 400 });
    if (itemType === "confession") {
      await prisma.confession.update({ where: { id: refId }, data: { text: redactedText } });
    } else if (itemType === "comment") {
      await prisma.comment.update({ where: { id: refId }, data: { text: redactedText } });
    }
    await prisma.moderationAction.create({
      data: {
        itemType,
        refId,
        action: "redact",
        reasonCode: queueItem.reason,
        hashBefore: queueItem.hash,
        redactedText,
        createdAt: new Date(),
      },
    });
    return NextResponse.json({ success: true });
  }
  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
};
// End of file
