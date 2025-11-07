
type AnalyticsCardsProps = {
  summary: {
    totalConfessions: number;
    totalComments: number;
    publishedCount: number;
    queuedCount: number;
  };
  t: Record<string, string>;
};

export function AnalyticsCards({ summary, t }: AnalyticsCardsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-4">
      <div className="bg-white rounded shadow p-4 text-center">
        <div className="text-2xl font-bold">{summary.totalConfessions}</div>
        <div className="text-xs text-gray-500">{t.total_confessions}</div>
      </div>
      <div className="bg-white rounded shadow p-4 text-center">
        <div className="text-2xl font-bold">{summary.totalComments}</div>
        <div className="text-xs text-gray-500">{t.total_comments}</div>
      </div>
      <div className="bg-white rounded shadow p-4 text-center">
        <div className="text-2xl font-bold">{summary.publishedCount}</div>
        <div className="text-xs text-gray-500">{t.published}</div>
      </div>
      <div className="bg-white rounded shadow p-4 text-center">
        <div className="text-2xl font-bold">{summary.queuedCount}</div>
        <div className="text-xs text-gray-500">{t.queued}</div>
      </div>
    </div>
  );
}
