import { Level1Analysis } from "@/types/restaurant";
import { FileSpreadsheet, AlertCircle, Hash } from "lucide-react";

interface Props {
  analysis: Level1Analysis;
}

export function DataSummary({ analysis }: Props) {
  const missingWithData = analysis.missingValues.filter((m) => m.missing > 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {/* Column Info */}
      <div className="glass-card rounded-xl p-6 animate-slide-up">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <FileSpreadsheet className="w-5 h-5 text-primary" />
          Dataset Overview
        </h3>
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Total Rows</span>
            <span className="font-semibold text-foreground">{analysis.rowCount.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Total Columns</span>
            <span className="font-semibold text-foreground">{analysis.columnCount}</span>
          </div>
          <div className="border-t border-border pt-3 mt-3">
            <p className="text-xs text-muted-foreground mb-2">Columns:</p>
            <div className="flex flex-wrap gap-1 max-h-32 overflow-y-auto">
              {analysis.columns.map((col) => (
                <span key={col} className="text-xs bg-secondary/50 px-2 py-0.5 rounded">
                  {col}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Missing Values */}
      <div className="glass-card rounded-xl p-6 animate-slide-up">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-primary" />
          Missing Values Summary
        </h3>
        {missingWithData.length === 0 ? (
          <p className="text-sm text-muted-foreground">No missing values found!</p>
        ) : (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {missingWithData.slice(0, 10).map((m) => (
              <div key={m.column} className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground truncate max-w-[150px]">{m.column}</span>
                <div className="flex items-center gap-2">
                  <div className="w-16 h-2 bg-secondary rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-destructive/70 rounded-full" 
                      style={{ width: `${Math.min(m.percentage, 100)}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium w-12 text-right">{m.percentage.toFixed(1)}%</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Data Types */}
      <div className="glass-card rounded-xl p-6 animate-slide-up">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <Hash className="w-5 h-5 text-primary" />
          Data Types Summary
        </h3>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {analysis.dataTypes.slice(0, 12).map((dt) => (
            <div key={dt.column} className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground truncate max-w-[120px]">{dt.column}</span>
              <span className={`text-xs px-2 py-0.5 rounded ${
                dt.type === "number" ? "bg-blue-500/20 text-blue-400" :
                dt.type === "boolean" ? "bg-green-500/20 text-green-400" :
                "bg-purple-500/20 text-purple-400"
              }`}>
                {dt.type}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}