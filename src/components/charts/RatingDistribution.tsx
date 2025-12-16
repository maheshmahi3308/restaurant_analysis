import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { CleanedRestaurantData } from "@/types/restaurant";

interface Props {
  data: CleanedRestaurantData[];
}

export function RatingDistribution({ data }: Props) {
  const distribution = [
    { range: "0-1", count: 0, color: "hsl(var(--destructive))" },
    { range: "1-2", count: 0, color: "hsl(var(--chart-5))" },
    { range: "2-3", count: 0, color: "hsl(var(--chart-4))" },
    { range: "3-4", count: 0, color: "hsl(var(--chart-2))" },
    { range: "4-5", count: 0, color: "hsl(var(--chart-1))" },
  ];

  data.forEach((r) => {
    const rating = r.aggregate_rating;
    if (rating >= 0 && rating < 1) distribution[0].count++;
    else if (rating >= 1 && rating < 2) distribution[1].count++;
    else if (rating >= 2 && rating < 3) distribution[2].count++;
    else if (rating >= 3 && rating < 4) distribution[3].count++;
    else if (rating >= 4 && rating <= 5) distribution[4].count++;
  });

  return (
    <div className="glass-card rounded-xl p-6 animate-slide-up">
      <h3 className="text-lg font-semibold text-foreground mb-4">
        Rating Distribution (Target Variable)
      </h3>
      <div className="h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={distribution}>
            <XAxis
              dataKey="range"
              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
              axisLine={{ stroke: "hsl(var(--border))" }}
            />
            <YAxis
              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
              axisLine={{ stroke: "hsl(var(--border))" }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
                color: "hsl(var(--foreground))",
              }}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {distribution.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
