"use client";
import { useState, useEffect } from "react";
import { ModerationTable } from "../(components)/ModerationTable";
import { DiffRedactor } from "../(components)/DiffRedactor";
import { LocaleToggle } from "../(components)/LocaleToggle";
import en from "../(i18n)/en.json";
import am from "../(i18n)/am.json";

export default function QueuePage() {
  const [locale, setLocale] = useState("en");
  const t = locale === "en" ? en : am;
  type ModerationQueueItem = {
    id: number;
    itemType: string;
    refId: number;
    reason: string;
    hash: string;
    createdAt: string;
    text?: string;
    tags?: string;
    contentWarning?: string;
    status?: string;
  };
  const [items, setItems] = useState<ModerationQueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [redactId, setRedactId] = useState<number|null>(null);
  const [redactText, setRedactText] = useState<string>("");
  const [actionLoading, setActionLoading] = useState(false);

  // Fetch moderation queue
  useEffect(() => {
    fetch("/api/admin/queue", {
      headers: { Authorization: `Bearer ${process.env.NEXT_PUBLIC_ADMIN_TOKEN || "demo"}` }
    })
      .then(res => res.json())
      .then(data => {
        setItems(data.items || []);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load moderation queue");
        setLoading(false);
      });
  }, []);

  async function handleApprove(id: number) {
    setActionLoading(true);
    void fetch("/api/admin/queue", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.NEXT_PUBLIC_ADMIN_TOKEN || "demo"}` },
      body: JSON.stringify({ action: "approve", id }),
    }).then(res => {
      if (res.ok) setItems(items => items.filter(i => i.id !== id));
      setActionLoading(false);
    });
  }
  async function handleReject(id: number) {
    setActionLoading(true);
    void fetch("/api/admin/queue", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.NEXT_PUBLIC_ADMIN_TOKEN || "demo"}` },
      body: JSON.stringify({ action: "reject", id }),
    }).then(res => {
      if (res.ok) setItems(items => items.filter(i => i.id !== id));
      setActionLoading(false);
    });
  }
  function handleRedact(id: number) {
    setRedactId(id);
    setRedactText(items.find(i => i.id === id)?.text || "");
  }
  async function handleSaveRedact(redacted: string) {
    if (!redactId) return;
    setActionLoading(true);
    void fetch("/api/admin/queue", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.NEXT_PUBLIC_ADMIN_TOKEN || "demo"}` },
      body: JSON.stringify({ action: "redact", id: redactId, redactedText: redacted }),
    }).then(() => {
      setRedactId(null);
      setActionLoading(false);
    });
  }

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold">{t.queue}</h1>
        <LocaleToggle locale={locale} setLocale={setLocale} />
      </div>
      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <div className="text-red-600">{error}</div>
      ) : (
        <>
          <ModerationTable items={items} onApprove={handleApprove} onReject={handleReject} onRedact={handleRedact} />
          {redactId && (
            <div className="mt-6">
              <h2 className="font-bold mb-2">{t.redaction_editor}</h2>
              <DiffRedactor original={redactText} onRedact={handleSaveRedact} />
            </div>
          )}
          {actionLoading && <div className="mt-2 text-sm">Processing...</div>}
        </>
      )}
    </div>
  );
}
