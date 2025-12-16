import { MLModelResult } from "@/types/restaurant";
import { Button } from "@/components/ui/button";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  ZAxis,
  Cell,
} from "recharts";
import { Download, Brain, TrendingUp, Target } from "lucide-react";
import { exportModelAsJSON } from "@/utils/mlModels";

interface Props {
  results: MLModelResult[];
}

export function MLResults({ results }: Props) {
  const handleDownload = (model: MLModelResult) => {
    const json = exportModelAsJSON(model);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${model.modelName.replace(/\s+/g, "_")}_model.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (results.length === 0) return null;

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-xl bg-primary/10">
          <Brain className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            Machine Learning Models
          </h2>
          <p className="text-muted-foreground">
            Rating prediction using multiple algorithms
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {results.map((model) => (
          <div
            key={model.modelName}
            className="glass-card rounded-xl p-6 hover:border-primary/50 transition-colors"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">
                {model.modelName}
              </h3>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDownload(model)}
                className="border-border/50"
              >
                <Download className="w-4 h-4 mr-1" />
                Export
              </Button>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              <div className="text-center p-3 rounded-lg bg-secondary">
                <Target className="w-4 h-4 mx-auto text-primary mb-1" />
                <p className="text-xl font-bold font-mono text-foreground">
                  {(model.r2Score * 100).toFixed(1)}%
                </p>
                <p className="text-xs text-muted-foreground">R² Score</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-secondary">
                <TrendingUp className="w-4 h-4 mx-auto text-chart-2 mb-1" />
                <p className="text-xl font-bold font-mono text-foreground">
                  {model.mae.toFixed(3)}
                </p>
                <p className="text-xs text-muted-foreground">MAE</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-secondary">
                <TrendingUp className="w-4 h-4 mx-auto text-chart-4 mb-1" />
                <p className="text-xl font-bold font-mono text-foreground">
                  {model.mse.toFixed(3)}
                </p>
                <p className="text-xs text-muted-foreground">MSE</p>
              </div>
            </div>

            {/* Feature Importance */}
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-3">
                Feature Importance
              </p>
              <div className="h-[150px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={model.featureImportance}
                    layout="vertical"
                    margin={{ left: 60 }}
                  >
                    <XAxis
                      type="number"
                      domain={[0, 1]}
                      tick={{
                        fill: "hsl(var(--muted-foreground))",
                        fontSize: 10,
                      }}
                    />
                    <YAxis
                      type="category"
                      dataKey="feature"
                      tick={{
                        fill: "hsl(var(--muted-foreground))",
                        fontSize: 11,
                      }}
                      width={55}
                    />
                    <Tooltip
                      formatter={(value: number) =>
                        (value * 100).toFixed(1) + "%"
                      }
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                        color: "hsl(var(--foreground))",
                      }}
                    />
                    <Bar dataKey="importance" radius={[0, 4, 4, 0]}>
                      {model.featureImportance.map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={`hsl(var(--chart-${(index % 5) + 1}))`}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Predictions vs Actual */}
      <div className="glass-card rounded-xl p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">
          Predictions vs Actual Ratings
        </h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart>
              <XAxis
                type="number"
                dataKey="actual"
                name="Actual"
                domain={[0, 5]}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                label={{
                  value: "Actual Rating",
                  position: "bottom",
                  fill: "hsl(var(--muted-foreground))",
                }}
              />
              <YAxis
                type="number"
                dataKey="predicted"
                name="Predicted"
                domain={[0, 5]}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                label={{
                  value: "Predicted",
                  angle: -90,
                  position: "insideLeft",
                  fill: "hsl(var(--muted-foreground))",
                }}
              />
              <ZAxis range={[40, 40]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  color: "hsl(var(--foreground))",
                }}
              />
              <Scatter
                name={results[0]?.modelName || "Model"}
                data={results[0]?.predictions.map((pred, i) => ({
                  actual: results[0].actual[i],
                  predicted: pred,
                }))}
                fill="hsl(var(--primary))"
                fillOpacity={0.6}
              />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
