import { useCallback } from "react";
import { Upload, FileSpreadsheet } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  onFileUpload: (file: File) => void;
  isLoading: boolean;
}

export function FileUpload({ onFileUpload, isLoading }: FileUploadProps) {
  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file && file.name.endsWith(".csv")) {
        onFileUpload(file);
      }
    },
    [onFileUpload]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        onFileUpload(file);
      }
    },
    [onFileUpload]
  );

  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      className={cn(
        "relative flex flex-col items-center justify-center w-full max-w-2xl mx-auto",
        "p-12 rounded-2xl border-2 border-dashed border-border/50",
        "bg-card/50 backdrop-blur-sm transition-all duration-300",
        "hover:border-primary/50 hover:bg-card/80",
        "group cursor-pointer",
        isLoading && "opacity-50 pointer-events-none"
      )}
    >
      <input
        type="file"
        accept=".csv"
        onChange={handleChange}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        disabled={isLoading}
      />

      <div className="relative">
        <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse-glow" />
        <div className="relative w-20 h-20 rounded-full bg-secondary flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
          {isLoading ? (
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          ) : (
            <Upload className="w-8 h-8 text-primary" />
          )}
        </div>
      </div>

      <h3 className="text-xl font-semibold text-foreground mb-2">
        {isLoading ? "Processing Dataset..." : "Upload Your Dataset"}
      </h3>
      <p className="text-muted-foreground text-center mb-4">
        {isLoading
          ? "Cleaning and analyzing your data"
          : "Drag and drop your CSV file here, or click to browse"}
      </p>

      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <FileSpreadsheet className="w-4 h-4" />
        <span>Supports CSV files up to 20MB</span>
      </div>
    </div>
  );
}
