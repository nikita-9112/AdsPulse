
import type { CampaignKPIs } from "./kpi.utils";

interface KPICardsProps {
  kpis: CampaignKPIs;
  currencyCode: string | null;
}

export default function KPICards({
  kpis,
  currencyCode,
}: KPICardsProps) {
  const formatNumber = (value: number | null) => {
    if (value === null || !Number.isFinite(value)) {
      return "—";
    }

    return new Intl.NumberFormat("en-IN", {
      maximumFractionDigits: 2,
    }).format(value);
  };

  const formatPercentage = (value: number | null) => {
    return value === null ? "—" : `${formatNumber(value)}%`;
  };

  const formatCurrency = (value: number | null) => {
    if (value === null) return "—";

    if (!currencyCode) {
      return formatNumber(value);
    }

    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: currencyCode,
        maximumFractionDigits: 2,
      }).format(value);
    } catch {
      return `${currencyCode} ${formatNumber(value)}`;
    }
  };

  const cards = [
    {
      title: "Click-through Rate",
      shortTitle: "CTR",
      value: formatPercentage(kpis.ctr),
      description: "Clicks / Impressions",
    },
    {
      title: "Average CPC",
      shortTitle: "Avg. CPC",
      value: formatCurrency(kpis.averageCpc),
      description: "Cost / Clicks",
    },
    {
      title: "Conversion Rate",
      shortTitle: "Conv. Rate",
      value: formatPercentage(kpis.conversionRate),
      description: "Conversions / Clicks",
    },
    {
      title: "Cost per Acquisition",
      shortTitle: "CPA",
      value: formatCurrency(kpis.cpa),
      description: "Cost / Conversions",
    },
    {
      title: "Return on Ad Spend",
      shortTitle: "ROAS",
      value:
        kpis.roas === null
          ? "—"
          : `${formatNumber(kpis.roas)}x`,
      description: "Conversion Value / Cost",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {cards.map((card) => (
        <div
          key={card.shortTitle}
          className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5"
        >
          <p className="truncate text-sm font-medium text-gray-500">
            {card.title}
          </p>

          <p className="mt-3 break-words text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl">
            {card.value}
          </p>

          <p className="mt-2 text-xs text-gray-400">
            {card.description}
          </p>
        </div>
      ))}
    </div>
  );
}
