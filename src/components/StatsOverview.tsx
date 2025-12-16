import { DescriptiveStats } from "@/types/restaurant";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BarChart3 } from "lucide-react";

interface Props {
  stats: DescriptiveStats[];
}

export function StatsOverview({ stats }: Props) {
  return (
    <div className="glass-card rounded-xl p-6 animate-slide-up">
      <div className="flex items-center gap-3 mb-4">
        <BarChart3 className="w-5 h-5 text-primary" />
        <h3 className="text-lg font-semibold text-foreground">
          Descriptive Statistics
        </h3>
      </div>

      <div className="overflow-x-auto scrollbar-thin">
        <Table>
          <TableHeader>
            <TableRow className="border-border/50">
              <TableHead className="text-muted-foreground">Column</TableHead>
              <TableHead className="text-muted-foreground text-right">
                Count
              </TableHead>
              <TableHead className="text-muted-foreground text-right">
                Mean
              </TableHead>
              <TableHead className="text-muted-foreground text-right">
                Std Dev
              </TableHead>
              <TableHead className="text-muted-foreground text-right">
                Min
              </TableHead>
              <TableHead className="text-muted-foreground text-right">
                Median
              </TableHead>
              <TableHead className="text-muted-foreground text-right">
                Max
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {stats.map((stat) => (
              <TableRow
                key={stat.column}
                className="border-border/30 hover:bg-secondary/50"
              >
                <TableCell className="font-medium text-foreground">
                  {stat.column}
                </TableCell>
                <TableCell className="text-right font-mono text-muted-foreground">
                  {stat.count.toLocaleString()}
                </TableCell>
                <TableCell className="text-right font-mono text-foreground">
                  {stat.mean.toFixed(2)}
                </TableCell>
                <TableCell className="text-right font-mono text-muted-foreground">
                  {stat.std.toFixed(2)}
                </TableCell>
                <TableCell className="text-right font-mono text-muted-foreground">
                  {stat.min.toFixed(2)}
                </TableCell>
                <TableCell className="text-right font-mono text-foreground">
                  {stat.median.toFixed(2)}
                </TableCell>
                <TableCell className="text-right font-mono text-muted-foreground">
                  {stat.max.toFixed(2)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
