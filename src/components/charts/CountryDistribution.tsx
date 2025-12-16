import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Globe } from "lucide-react";

interface Props {
  data: { country: number; count: number; avgRating: number }[];
}

const COUNTRY_NAMES: { [key: number]: string } = {
  1: "India",
  14: "Australia",
  30: "Brazil",
  37: "Canada",
  94: "Indonesia",
  148: "New Zealand",
  162: "Philippines",
  166: "Qatar",
  184: "Singapore",
  189: "South Africa",
  191: "Sri Lanka",
  208: "Turkey",
  214: "UAE",
  215: "United Kingdom",
  216: "United States",
};

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

export function CountryDistribution({ data }: Props) {
  const chartData = data.slice(0, 10).map((d) => ({
    ...d,
    name: COUNTRY_NAMES[d.country] || `Country ${d.country}`,
  }));

  return (
    <div className="glass-card rounded-xl p-6 animate-slide-up">
      <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
        <Globe className="w-5 h-5 text-primary" />
        Country-wise Restaurant Distribution
      </h3>
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical">
            <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
            <YAxis 
              type="category" 
              dataKey="name" 
              stroke="hsl(var(--muted-foreground))" 
              fontSize={11}
              width={100}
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
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {chartData.slice(0, 6).map((item) => (
          <div key={item.country} className="flex justify-between text-xs text-muted-foreground">
            <span>{item.name}</span>
            <span className="font-medium text-foreground">★ {item.avgRating.toFixed(2)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}