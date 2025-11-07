const BOT_TOKEN = process.env.BOT_TOKEN!;
const CHANNEL_ID = Number(process.env.CHANNEL_ID!);
const GROUP_ID = Number(process.env.DISCUSSION_GROUP_ID!);

export async function tgSendMessage(chatId: number | string, payload: {
  text: string;
  reply_markup?: object;
  reply_to_message_id?: number;
}) {
  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: payload.text,
      reply_markup: payload.reply_markup,
      reply_to_message_id: payload.reply_to_message_id,
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }),
  });
  return res.json();
}

export function channelDeepLink(channelId: number, messageId: number): string {
  const shortId = String(channelId).startsWith("-100")
    ? String(channelId).slice(4)
    : String(channelId);
  return `https://t.me/c/${shortId}/${messageId}`;
}

export const ids = { CHANNEL_ID, GROUP_ID };