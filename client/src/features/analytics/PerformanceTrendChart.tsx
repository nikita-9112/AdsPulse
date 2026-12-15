
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { CampaignMetric } from "../../services/googleAdsService";

interface PerformanceTrendChartProps {
  metrics: CampaignMetric[];
  currencyCode: string | null;
}

export default function PerformanceTrendChart({
  metrics,
  currencyCode,
}: PerformanceTrendChartProps) {
  const dailyData = Object.values(
    metrics.reduce<
      Record<
        string,
        {
          date: string;
          impressions: number;
          clicks: number;
          cost: number;
        }
      >
    >((accumulator, metric) => {
      const date = metric.reportDate;

      if (!accumulator[date]) {
        accumulator[date] = {
          date,
          impressions: 0,
          clicks: 0,
          cost: 0,
        };
      }

      accumulator[date].impressions += Number(metric.impressions);
      accumulator[date].clicks += Number(metric.clicks);
      accumulator[date].cost += Number(metric.costMicros ?? 0) / 1_000_000;

      return accumulator;
    }, {})
  ).sort((a, b) => a.date.localeCompare(b.date));

  const formatDate = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
    });

  const formatCurrency = (value: number) => {
    if (!currencyCode) {
      return value.toFixed(2);
    }

    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: currencyCode,
        maximumFractionDigits: 2,
      }).format(value);
    } catch {
      return `${currencyCode} ${value.toFixed(2)}`;
    }
  };

  const charts = [
    {
      title: "Impressions",
      dataKey: "impressions",
      color: "#1A73E8",
      format: (value: number) => value.toLocaleString("en-IN"),
    },
    {
      title: "Clicks",
      dataKey: "clicks",
      color: "#188038",
      format: (value: number) => value.toLocaleString("en-IN"),
    },
    {
      title: "Advertising Cost",
      dataKey: "cost",
      color: "#F9AB00",
      format: formatCurrency,
    },
  ] as const;

  return (
    <section className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-gray-900">
          Daily Performance Trends
        </h3>
        <p className="text-sm text-gray-500">
          Daily impressions, clicks and advertising cost.
        </p>
      </div>

      {dailyData.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          No performance data available to display trends.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
          {charts.map((chart) => (
            <div
              key={chart.dataKey}
              className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
            >
              <h4 className="mb-4 text-sm font-semibold text-gray-700">
                {chart.title}
              </h4>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={dailyData}
                    margin={{
                      top: 5,
                      right: 12,
                      left: 0,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid
                      stroke="#E5E7EB"
                      strokeDasharray="3 3"
                    />

                    <XAxis
                      dataKey="date"
                      tickFormatter={formatDate}
                      tick={{ fontSize: 11 }}
                    />

                    <YAxis
                      tick={{ fontSize: 11 }}
                      width={55}
                    />

                    <Tooltip
                      labelFormatter={(label) =>
                        formatDate(String(label))
                      }
                      formatter={(value) => [
                        chart.format(Number(value)),
                        chart.title,
                      ]}
                    />

                    <Line
                      type="monotone"
                      dataKey={chart.dataKey}
                      stroke={chart.color}
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
