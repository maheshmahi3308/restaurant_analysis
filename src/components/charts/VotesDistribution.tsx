import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { CleanedRestaurantData } from "@/types/restaurant";

interface Props {
  data: CleanedRestaurantData[];
}

export function VotesDistribution({ data }: Props) {
  const maxVotes = Math.max(...data.map((r) => r.votes));
  const bucketSize = Math.ceil(maxVotes / 10);

  const distribution: { range: string; count: number }[] = [];
  for (let i = 0; i < 10; i++) {
    const start = i * bucketSize;
    const end = (i + 1) * bucketSize;
    const count = data.filter((r) => r.votes >= start && r.votes < end).length;
    distribution.push({
      range: `${(start / 1000).toFixed(0)}k-${(end / 1000).toFixed(0)}k`,
      count,
    });
  }

  return (
    <div className="glass-card rounded-xl p-6 animate-slide-up">
      <h3 className="text-lg font-semibold text-foreground mb-4">
        Votes Distribution
      </h3>
      <div className="h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={distribution}>
            <defs>
              <linearGradient id="votesGradient" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="hsl(var(--chart-2))"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="hsl(var(--chart-2))"
                  stopOpacity={0.1}
                />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="range"
              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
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
            <Area
              type="monotone"
              dataKey="count"
              stroke="hsl(var(--chart-2))"
              fill="url(#votesGradient)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
