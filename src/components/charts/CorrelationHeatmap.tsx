interface Props {
  data: { x: string; y: string; value: number }[];
}

export function CorrelationHeatmap({ data }: Props) {
  const cols = [...new Set(data.map((d) => d.x))];

  const getColor = (value: number) => {
    if (value >= 0.7) return "bg-chart-1";
    if (value >= 0.4) return "bg-chart-2";
    if (value >= 0.1) return "bg-chart-4";
    if (value >= -0.1) return "bg-muted";
    if (value >= -0.4) return "bg-chart-5/50";
    return "bg-destructive/50";
  };

  return (
    <div className="glass-card rounded-xl p-6 animate-slide-up">
      <h3 className="text-lg font-semibold text-foreground mb-4">
        Correlation Heatmap
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th className="p-2 text-sm text-muted-foreground"></th>
              {cols.map((col) => (
                <th
                  key={col}
                  className="p-2 text-sm text-muted-foreground capitalize"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cols.map((row) => (
              <tr key={row}>
                <td className="p-2 text-sm text-muted-foreground capitalize font-medium">
                  {row}
                </td>
                {cols.map((col) => {
                  const cell = data.find((d) => d.x === row && d.y === col);
                  const value = cell?.value ?? 0;
                  return (
                    <td key={col} className="p-2">
                      <div
                        className={`w-16 h-12 ${getColor(
                          value
                        )} rounded-lg flex items-center justify-center transition-transform hover:scale-105`}
                      >
                        <span className="text-sm font-mono font-medium text-foreground">
                          {value.toFixed(2)}
                        </span>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-center gap-4 mt-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-chart-1 rounded" />
          <span>Strong positive</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-muted rounded" />
          <span>No correlation</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-destructive/50 rounded" />
          <span>Negative</span>
        </div>
      </div>
    </div>
  );
}
