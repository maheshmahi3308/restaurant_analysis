import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LabelList } from "recharts";
import { DollarSign } from "lucide-react";

interface Props {
  distribution: { range: number; count: number }[];
  ratings: { range: number; avgRating: number; count: number }[];
}

const PRICE_LABELS: { [key: number]: string } = {
  1: "Budget",
  2: "Mid-Range",
  3: "Premium",
  4: "Luxury",
};

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
];

export function PriceRangeChart({ distribution, ratings }: Props) {
  const chartData = distribution.map((d) => {
    const ratingData = ratings.find((r) => r.range === d.range);
    return {
      range: d.range,
      label: PRICE_LABELS[d.range] || `Range ${d.range}`,
      count: d.count,
      avgRating: ratingData?.avgRating || 0,
    };
  });

  return (
    <div className="glass-card rounded-xl p-6 animate-slide-up">
      <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
        <DollarSign className="w-5 h-5 text-primary" />
        Price Range Distribution & Ratings
      </h3>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical">
            <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
            <YAxis 
              type="category" 
              dataKey="label" 
              stroke="hsl(var(--muted-foreground))" 
              fontSize={12}
              width={80}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
                color: "hsl(var(--foreground))",
              }}
              formatter={(value: number, name: string) => [
                name === "count" ? value.toLocaleString() : value.toFixed(2),
                name === "count" ? "Restaurants" : "Avg Rating",
              ]}
            />
            <Bar dataKey="count" radius={[0, 4, 4, 0]}>
              {chartData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
              <LabelList 
                dataKey="avgRating" 
                position="right" 
                fill="hsl(var(--foreground))"
                fontSize={11}
                formatter={(val: number) => `★ ${val.toFixed(1)}`}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap justify-center gap-4 mt-4">
        {chartData.map((item, idx) => (
          <div key={item.range} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded" style={{ backgroundColor: COLORS[idx] }} />
            <span className="text-xs text-muted-foreground">
              {item.label}: {item.count.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}