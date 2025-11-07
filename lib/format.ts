export function formatDateUTCYYYYMMDD(d = new Date()): string {
  return new Date(d.toISOString()).toISOString().slice(0, 10);
}

export function formatConfessionPost(confessionId: number, body: string, dateStr: string, supportText: string) {
  const header = `Confession #${confessionId} • ${dateStr}`;
  return `${header}\n\n${body}\n\n${supportText}`;
}

export function buildButtons(confessionId: number, channelMessageId?: number, deepLink?: string) {
  const rows: Array<Array<{ text: string; url?: string; callback_data?: string }>> = [];
  if (channelMessageId && deepLink) {
    rows.push([{ text: "See comments", url: deepLink }]);
  }
  rows.push([{ text: "Add anonymous comment", callback_data: `add_comment:${confessionId}` }]);
  rows.push([
    { text: "Report", callback_data: `report_conf:${confessionId}` },
    { text: "Rules", callback_data: `rules` }
  ]);
  return { inline_keyboard: rows };
}