import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { CalendarCheck } from "lucide-react";

interface Props {
  data: { label: string; value: number }[];
}

export function TableBookingPie({ data }: Props) {
  const COLORS = ["hsl(var(--chart-2))", "hsl(var(--muted))"];

  return (
    <div className="glass-card rounded-xl p-6 animate-slide-up">
      <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
        <CalendarCheck className="w-5 h-5 text-primary" />
        Table Booking Distribution
      </h3>
      <div className="h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              outerRadius={80}
              dataKey="value"
              nameKey="label"
              label={({ label, percent }) =>
                `${label}: ${(percent * 100).toFixed(0)}%`
              }
              labelLine={false}
            >
              {data.map((_, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
                color: "hsl(var(--foreground))",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex justify-center gap-6 mt-4">
        {data.map((item, idx) => (
          <div key={item.label} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: COLORS[idx] }}
            />
            <span className="text-sm text-muted-foreground">
              {item.label}: {item.value.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}