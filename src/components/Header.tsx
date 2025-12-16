import { UtensilsCrossed, Database, BarChart3, Brain } from "lucide-react";

interface Props {
  hasData: boolean;
}

export function Header({ hasData }: Props) {
  return (
    <header className="relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />

      <div className="relative container mx-auto px-4 py-12">
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center gap-3 mb-4">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/30 blur-xl rounded-full" />
              <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <UtensilsCrossed className="w-8 h-8 text-primary-foreground" />
              </div>
            </div>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="gradient-text">Restaurant Analytics</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mb-8">
            Upload your restaurant dataset to unlock powerful insights, visualizations,
            and machine learning predictions
          </p>

          {hasData && (
            <div className="flex flex-wrap items-center justify-center gap-6 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Database className="w-4 h-4 text-primary" />
                <span>Data Processing</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <BarChart3 className="w-4 h-4 text-chart-2" />
                <span>Visualizations</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Brain className="w-4 h-4 text-accent" />
                <span>ML Predictions</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
