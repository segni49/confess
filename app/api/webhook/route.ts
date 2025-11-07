import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sanitize, detectViolation, contentHash } from "@/lib/moderation";
import { ids, tgSendMessage, channelDeepLink } from "@/lib/telegram";
import { formatDateUTCYYYYMMDD, formatConfessionPost, buildButtons } from "@/lib/format";
import { getConfig } from "@/lib/config";

// Telegram update type (minimal for this handler)
type TelegramUpdate = {
  message?: {
    text?: string;
    from?: { id: number };
    chat?: { id: number };
  };
  callback_query?: {
    data?: string;
    message?: { chat?: { id: number } };
    from?: { id: number };
  };
};

export async function POST(req: NextRequest) {
  const update: TelegramUpdate = await req.json();

  // Handle callback queries (buttons)
  if (update.callback_query) {
    const cq = update.callback_query;
    const data: string = cq.data || "";
  // const chatId = cq.message?.chat?.id; // not used
    const fromId = cq.from?.id;

    // Rules
    if (data === "rules") {
      const rules = await getConfig("rules_text");
      if (typeof fromId === "number") {
        await tgSendMessage(fromId, { text: rules });
      }
      return NextResponse.json({ ok: true });
    }

    // Add comment
    if (data.startsWith("add_comment:")) {
      const confessionId = Number(data.split(":")[1]);
      if (typeof fromId === "number") {
        await tgSendMessage(fromId, { text: `Write your anonymous comment for Confession #${confessionId}. Reply to this message with your comment text.` });
      }
      // We avoid storing identity; rely on the next message from this user carrying comment text and resolve via a short-lived in-memory map if you choose (Part 1: stateless approach with simple instruction is acceptable).
      return NextResponse.json({ ok: true });
    }

    // Report
    if (data.startsWith("report_conf:")) {
      if (typeof fromId === "number") {
        await tgSendMessage(fromId, { text: "Reply with the Confession ID and reason. A moderator will review." });
      }
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: true });
  }

  // Handle messages (submissions or comments)
  if (update.message) {
    const msg = update.message;
    const text: string = String(msg.text || "").trim();
    const fromId = msg.from?.id;
  // const chatId = msg.chat?.id; // not used

    // Simple command routing for Part 1
    if (text.toLowerCase() === "/start") {
      const kb = {
        inline_keyboard: [
          [{ text: "Submit confession", callback_data: "submit" }],
          [{ text: "Rules", callback_data: "rules" }, { text: "Support resources", callback_data: "support" }],
          [{ text: "Report a post", callback_data: "report" }]
        ]
      };
      if (typeof fromId === "number") {
        await tgSendMessage(fromId, { text: "Welcome. You can share anonymously here.", reply_markup: kb });
      }
      return NextResponse.json({ ok: true });
    }

    // Minimal heuristic: detect a "Publish:" pattern to treat message as a confession payload for Part 1 stateless demo.
    // For production conversations, you would implement step prompts using callback queries and message context; in Part 2 we add full conversational state.
    if (/^CONFESSION:/i.test(text)) {
      // Expected format:
      // CONFESSION:
      // What happened: ...
      // How I feel: ...
      // Tags: ...
      const body = sanitize(text.replace(/^CONFESSION:\s*/i, ""));
      const violation = detectViolation(body);
      const now = new Date();

      const confession = await prisma.confession.create({
        data: {
          text: body,
          tags: null,
          contentWarning: null,
          status: violation ? "queued" : "published",
          channelMessageId: null,
          createdAt: now
        }
      });

      if (violation) {
        await prisma.moderationQueue.create({
          data: {
            itemType: "confession",
            refId: confession.id,
            reason: violation.reason,
            hash: contentHash(body),
            createdAt: now
          }
        });
        if (typeof fromId === "number") {
          await tgSendMessage(fromId, { text: "Your confession is queued for moderation to keep everyone safe. It will be published if it meets the rules." });
        }
        return NextResponse.json({ ok: true });
      }

      const supportText = await getConfig("support_text");
      const postText = formatConfessionPost(confession.id, body, formatDateUTCYYYYMMDD(now), supportText);

      const sent = await tgSendMessage(ids.CHANNEL_ID, {
        text: postText,
        reply_markup: buildButtons(confession.id)
      });

      const channelMsgId = sent?.result?.message_id || sent?.message_id;
      await prisma.confession.update({
        where: { id: confession.id },
        data: { channelMessageId: channelMsgId }
      });

      const deepLink = channelDeepLink(ids.CHANNEL_ID, channelMsgId);
      // Update buttons with deep link
      await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/editMessageReplyMarkup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: ids.CHANNEL_ID,
          message_id: channelMsgId,
          reply_markup: buildButtons(confession.id, channelMsgId, deepLink)
        })
      });

      if (typeof fromId === "number") {
        await tgSendMessage(fromId, { text: `Published anonymously as Confession #${confession.id}.` });
      }
      return NextResponse.json({ ok: true });
    }

    // Treat any other text as a comment if it references "Comment for #ID:" (stateless Part 1 pattern)
    const commentMatch = text.match(/^COMMENT\s+FOR\s+#(\d+):\s*([\s\S]+)/i);
    if (commentMatch) {
      const confessionId = Number(commentMatch[1]);
      const commentText = sanitize(commentMatch[2]);
      const violation = detectViolation(commentText);
      if (violation) {
        if (typeof fromId === "number") {
          await tgSendMessage(fromId, { text: "Your comment includes content that violates the rules. Please revise." });
        }
        return NextResponse.json({ ok: true });
      }

      const confession = await prisma.confession.findUnique({ where: { id: confessionId } });
      if (!confession || confession.status !== "published" || !confession.channelMessageId) {
        if (typeof fromId === "number") {
          await tgSendMessage(fromId, { text: "Invalid confession reference." });
        }
        return NextResponse.json({ ok: true });
      }

      const count = await prisma.comment.count({ where: { confessionId } });
      const aliasIndex = count + 1;
      const now = new Date();
      const saved = await prisma.comment.create({
        data: {
          confessionId,
          text: commentText,
          aliasIndex,
          status: "published",
          threadMessageId: null,
          createdAt: now
        }
      });

      const alias = `Anonymous #${aliasIndex}`;
      const sent = await tgSendMessage(ids.GROUP_ID, {
        text: `${alias}:\n\n${commentText}`,
        reply_to_message_id: confession.channelMessageId
      });

      const threadMsgId = sent?.result?.message_id || sent?.message_id;
      await prisma.comment.update({
        where: { id: saved.id },
        data: { threadMessageId: threadMsgId }
      });

      if (typeof fromId === "number") {
        await tgSendMessage(fromId, { text: "Your anonymous comment has been posted." });
      }
      return NextResponse.json({ ok: true });
    }

    // Fallback: show help
    if (typeof fromId === "number") {
      await tgSendMessage(fromId, {
        text: "To submit anonymously, send a message starting with:\n\nCONFESSION:\nWhat happened: ...\nHow I feel: ...\nTags: ...\n\nTo comment, send:\nCOMMENT FOR #<confession_id>: <your comment>"
      });
    }
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ ok: true });
}
