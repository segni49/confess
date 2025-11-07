import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatConfessionPost, buildButtons } from "@/lib/format";
import { ids, tgSendMessage, channelDeepLink } from "@/lib/telegram";
import { getConfig } from "@/lib/config";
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

  const supportText = await getConfig("support_text");
  const postText = formatConfessionPost(numId, confession.text, new Date().toISOString().slice(0, 10), supportText);

  const sent = await tgSendMessage(ids.CHANNEL_ID, { text: postText, reply_markup: buildButtons(numId) });
  const channelMsgId = sent?.result?.message_id || sent?.message_id;

  await prisma.confession.update({ where: { id: numId }, data: { status: "published", channelMessageId: channelMsgId } });
  const deepLink = channelDeepLink(ids.CHANNEL_ID, channelMsgId);

  await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/editMessageReplyMarkup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: ids.CHANNEL_ID,
      message_id: channelMsgId,
      reply_markup: buildButtons(numId, channelMsgId, deepLink)
    })
  });

  await prisma.moderationAction.create({
    data: {
      itemType: "confession",
      refId: numId,
      action: "approve",
      reasonCode: "moderator_approve",
      notes: "",
      hashBefore: contentHash(confession.text),
      hashAfter: contentHash(confession.text),
    }
  });

  return NextResponse.json({ ok: true, channelMessageId: channelMsgId });
};
