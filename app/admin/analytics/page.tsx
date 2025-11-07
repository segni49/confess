"use client";
import { useState, useEffect } from "react";

type Summary = {
  totalConfessions: number;
  totalComments: number;
  publishedCount: number;
  queuedCount: number;
  rejectedCount: number;
};

type Trends = {
  labels: string[];
  values: number[];
};
import { AnalyticsCards } from "../(components)/AnalyticsCards";
import { TrendChart } from "../(components)/TrendChart";
import { Bar, Pie } from 'react-chartjs-2';
import en from "../(i18n)/en.json";
import am from "../(i18n)/am.json";
import { LocaleToggle } from "../(components)/LocaleToggle";

export default function AnalyticsPage() {
  const [locale, setLocale] = useState("en");
  const t = locale === "en" ? en : am;
  const [summary, setSummary] = useState<Summary | null>(null);
  const [trends, setTrends] = useState<Trends | null>(null);
  const [tagDist, setTagDist] = useState<{ labels: string[]; values: number[] } | null>(null);
  const [modDecisions, setModDecisions] = useState<{ labels: string[]; values: number[] } | null>(null);
  const [approvalLatency, setApprovalLatency] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/analytics")
      .then((res) => res.json())
      .then((data) => {
        setSummary({
          totalConfessions: data.totalConfessions,
          totalComments: data.totalComments,
          publishedCount: data.publishedCount,
          queuedCount: data.queuedCount,
          rejectedCount: data.rejectedCount,
        });
        if (data.commentVolume) {
          setTrends({
            labels: data.commentVolume.map((d: { createdAt: string }) => new Date(d.createdAt).toLocaleDateString()),
            values: data.commentVolume.map((d: { _count: { id: number } }) => d._count.id),
          });
        }
        if (data.tagDistribution) {
          setTagDist({
            labels: data.tagDistribution.map((d: { tag: string }) => d.tag),
            values: data.tagDistribution.map((d: { _count: { tag: number } }) => d._count.tag),
          });
        }
        if (data.moderationDecisions) {
          setModDecisions({
            labels: data.moderationDecisions.map((d: { action: string }) => d.action),
            values: data.moderationDecisions.map((d: { _count: { action: number } }) => d._count.action),
          });
        }
        setApprovalLatency(data.approvalLatency ?? null);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load analytics");
        setLoading(false);
      });
  }, []);
  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold">{t.analytics}</h1>
        <LocaleToggle locale={locale} setLocale={setLocale} />
      </div>
      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <div className="text-red-600">{error}</div>
      ) : summary ? (
        <>
          <AnalyticsCards summary={summary} t={t} />
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h2 className="font-bold mb-2">{t.trend_chart || "Trends"}</h2>
              {trends ? <TrendChart data={trends} label={t.total_confessions} /> : <div>No trend data</div>}
            </div>
            <div>
              <h2 className="font-bold mb-2">Tag Distribution</h2>
              {tagDist ? (
                <Pie data={{
                  labels: tagDist.labels,
                  datasets: [{ data: tagDist.values, backgroundColor: [
                    '#60a5fa', '#fbbf24', '#34d399', '#f87171', '#a78bfa', '#f472b6', '#facc15', '#38bdf8', '#4ade80', '#f87171'
                  ] }],
                }} />
              ) : <div>No tag data</div>}
            </div>
            <div>
              <h2 className="font-bold mb-2">Moderation Decisions (30d)</h2>
              {modDecisions ? (
                <Bar data={{
                  labels: modDecisions.labels,
                  datasets: [{ label: 'Count', data: modDecisions.values, backgroundColor: '#fbbf24' }],
                }} />
              ) : <div>No moderation data</div>}
            </div>
            <div>
              <h2 className="font-bold mb-2">Approval Latency</h2>
              {approvalLatency !== null ? (
                <div className="text-2xl font-bold">{approvalLatency.toFixed(2)}s</div>
              ) : <div>No latency data</div>}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
