import { Bar } from 'react-chartjs-2';

type TrendChartProps = {
  data: { labels: string[]; values: number[] };
  label: string;
};

export function TrendChart({ data, label }: TrendChartProps) {
  const chartData = {
    labels: data.labels,
    datasets: [
      {
        label,
        data: data.values,
        backgroundColor: 'rgba(59,130,246,0.5)',
      },
    ],
  };
  return (
    <div className="bg-white rounded shadow p-4">
      <Bar data={chartData} />
    </div>
  );
}
