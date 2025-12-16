import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Building2 } from "lucide-react";

interface Props {
  data: { city: string; count: number; avgRating: number }[];
}

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

export function CityDistribution({ data }: Props) {
  const chartData = data.slice(0, 10).map((d) => ({
    ...d,
    shortName: d.city.length > 12 ? d.city.substring(0, 12) + "..." : d.city,
  }));

  return (
    <div className="glass-card rounded-xl p-6 animate-slide-up">
      <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
        <Building2 className="w-5 h-5 text-primary" />
        Top Cities by Restaurant Count
      </h3>
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <XAxis 
              dataKey="shortName" 
              stroke="hsl(var(--muted-foreground))" 
              fontSize={10}
              angle={-45}
              textAnchor="end"
              height={60}
            />
            <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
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
              labelFormatter={(label) => {
                const item = chartData.find((d) => d.shortName === label);
                return item?.city || label;
              }}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {chartData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 space-y-1">
        {chartData.slice(0, 5).map((item) => (
          <div key={item.city} className="flex justify-between text-xs">
            <span className="text-muted-foreground">{item.city}</span>
            <span className="font-medium text-foreground">★ {item.avgRating.toFixed(2)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}