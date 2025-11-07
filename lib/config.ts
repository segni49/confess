import { prisma } from "./prisma";

export async function initDefaults() {
  const rules = await prisma.config.findUnique({ where: { key: "rules_text" } });
  if (!rules) await prisma.config.create({
    data: {
      key: "rules_text",
      value: "Rules:\n- Respect others; no harassment or slurs.\n- No doxxing.\n- Keep comments constructive.\n- If you feel at risk, talk to someone you trust.\n- Automated filters and human review apply.",
    }
  });

  const support = await prisma.config.findUnique({ where: { key: "support_text" } });
  if (!support) await prisma.config.create({
    data: {
      key: "support_text",
      value: "Support note:\nIf this topic feels heavy, consider talking to someone you trust. This channel is for sharing and support, not a replacement for professional help.",
    }
  });
}

export async function getConfig(key: string): Promise<string> {
  const row = await prisma.config.findUnique({ where: { key } });
  return row?.value ?? "";
}

export async function setConfig(key: string, value: string) {
  await prisma.config.upsert({ where: { key }, update: { value }, create: { key, value } });
}