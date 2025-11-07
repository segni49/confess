import crypto from "crypto";

export function sanitize(text: string): string {
  return text.trim().replace(/\s{3,}/g, "\n\n");
}

export function contentHash(text: string): string {
  return crypto.createHash("sha256").update(text).digest("hex");
}

const banned = [
  /\bkill\b/i,
  /\brape\b/i,
];

const doxxing = [
  /\b@[A-Za-z0-9_]{3,}\b/,
  /\b[A-Z][a-z]+ [A-Z][a-z]+\b/,
  /\b\d{3}[-\s]?\d{3}[-\s]?\d{4}\b/,
  /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/,
];

export function detectViolation(text: string): { reason: string } | null {
  for (const re of banned) if (re.test(text)) return { reason: "banned_phrase" };
  for (const re of doxxing) if (re.test(text)) return { reason: "doxxing" };
  // Optional: heuristic sensitive flag
  if (/suicide|harm myself|kill myself/i.test(text)) return { reason: "sensitive" };
  return null;
}

export function redactIdentifiers(text: string): string {
  let t = text;
  for (const re of doxxing) t = t.replace(re, "[redacted]");
  return t;
}