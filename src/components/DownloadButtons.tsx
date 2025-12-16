import { Button } from "@/components/ui/button";
import { Download, FileSpreadsheet, FileJson } from "lucide-react";
import { CleanedRestaurantData, MLModelResult } from "@/types/restaurant";

interface Props {
  data: CleanedRestaurantData[];
  mlResults: MLModelResult[];
}

export function DownloadButtons({ data, mlResults }: Props) {
  const downloadCSV = () => {
    if (data.length === 0) return;

    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(","),
      ...data.map((row) =>
        headers
          .map((header) => {
            const value = row[header];
            if (typeof value === "string" && value.includes(",")) {
              return `"${value}"`;
            }
            return value;
          })
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cleaned_restaurant_data.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadAllModels = () => {
    const modelsData = mlResults.map((model) => ({
      name: model.modelName,
      metrics: {
        r2Score: model.r2Score,
        mae: model.mae,
        mse: model.mse,
      },
      featureImportance: model.featureImportance,
    }));

    const blob = new Blob([JSON.stringify(modelsData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ml_models.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-wrap items-center gap-4">
      <Button
        onClick={downloadCSV}
        variant="outline"
        className="border-primary/50 text-primary hover:bg-primary/10"
      >
        <FileSpreadsheet className="w-4 h-4 mr-2" />
        Download Cleaned CSV
      </Button>

      {mlResults.length > 0 && (
        <Button
          onClick={downloadAllModels}
          variant="outline"
          className="border-accent/50 text-accent hover:bg-accent/10"
        >
          <FileJson className="w-4 h-4 mr-2" />
          Download All Models
        </Button>
      )}
    </div>
  );
}
