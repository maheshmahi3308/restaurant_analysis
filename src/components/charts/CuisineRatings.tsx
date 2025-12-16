import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from "recharts";
import { ChefHat } from "lucide-react";

interface Props {
  data: { cuisine: string; avgRating: number; count: number; totalVotes: number }[];
}

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

export function CuisineRatings({ data }: Props) {
  const chartData = data.slice(0, 15).map((d) => ({
    ...d,
    shortName: d.cuisine.length > 15 ? d.cuisine.substring(0, 15) + "..." : d.cuisine,
  }));

  const avgRating = data.length > 0 
    ? data.reduce((sum, d) => sum + d.avgRating, 0) / data.length 
    : 0;

  return (
    <div className="glass-card rounded-xl p-6 animate-slide-up col-span-full">
      <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
        <ChefHat className="w-5 h-5 text-primary" />
        Cuisine Ratings Analysis (Top 15 Cuisines with 10+ restaurants)
      </h3>
      <div className="h-[350px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical">
            <XAxis 
              type="number" 
              domain={[0, 5]} 
              stroke="hsl(var(--muted-foreground))" 
              fontSize={12}
              tickFormatter={(val) => val.toFixed(1)}
            />
            <YAxis 
              type="category" 
              dataKey="shortName" 
              stroke="hsl(var(--muted-foreground))" 
              fontSize={11}
              width={120}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
                color: "hsl(var(--foreground))",
              }}
              formatter={(value: number, name: string) => {
                if (name === "avgRating") return [value.toFixed(2), "Avg Rating"];
                return [value.toLocaleString(), name];
              }}
              labelFormatter={(label) => {
                const item = chartData.find((d) => d.shortName === label);
                return item?.cuisine || label;
              }}
            />
            <ReferenceLine 
              x={avgRating} 
              stroke="hsl(var(--primary))" 
              strokeDasharray="5 5" 
              label={{ 
                value: `Avg: ${avgRating.toFixed(2)}`, 
                fill: "hsl(var(--primary))",
                fontSize: 11,
                position: "top"
              }} 
            />
            <Bar dataKey="avgRating" radius={[0, 4, 4, 0]}>
              {chartData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.avgRating >= avgRating ? "hsl(var(--chart-1))" : "hsl(var(--chart-3))"} 
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 grid grid-cols-3 md:grid-cols-5 gap-3">
        {chartData.slice(0, 5).map((item) => (
          <div key={item.cuisine} className="bg-secondary/30 rounded-lg p-2 text-center">
            <p className="text-xs text-muted-foreground truncate">{item.cuisine}</p>
            <p className="text-sm font-semibold text-foreground">★ {item.avgRating.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground">{item.totalVotes.toLocaleString()} votes</p>
          </div>
        ))}
      </div>
    </div>
  );
}