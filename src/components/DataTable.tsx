import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { CleanedRestaurantData } from "@/types/restaurant";

interface DataTableProps {
  data: CleanedRestaurantData[];
  pageSize?: number;
}

export function DataTable({ data, pageSize = 10 }: DataTableProps) {
  const [currentPage, setCurrentPage] = useState(0);
  const totalPages = Math.ceil(data.length / pageSize);
  const startIndex = currentPage * pageSize;
  const endIndex = startIndex + pageSize;
  const currentData = data.slice(startIndex, endIndex);

  return (
    <div className="glass-card rounded-xl overflow-hidden animate-fade-in">
      <div className="overflow-x-auto scrollbar-thin">
        <Table>
          <TableHeader>
            <TableRow className="border-border/50 hover:bg-transparent">
              <TableHead className="text-muted-foreground font-semibold">Name</TableHead>
              <TableHead className="text-muted-foreground font-semibold">City</TableHead>
              <TableHead className="text-muted-foreground font-semibold">Cuisines</TableHead>
              <TableHead className="text-muted-foreground font-semibold text-right">Rating</TableHead>
              <TableHead className="text-muted-foreground font-semibold text-right">Votes</TableHead>
              <TableHead className="text-muted-foreground font-semibold text-right">Avg Cost</TableHead>
              <TableHead className="text-muted-foreground font-semibold text-center">Online Delivery</TableHead>
              <TableHead className="text-muted-foreground font-semibold text-center">Table Booking</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentData.map((row, idx) => (
              <TableRow
                key={idx}
                className="border-border/30 hover:bg-secondary/50 transition-colors"
              >
                <TableCell className="font-medium text-foreground max-w-[200px] truncate">
                  {row.name}
                </TableCell>
                <TableCell className="text-muted-foreground max-w-[150px] truncate">
                  {row.city}
                </TableCell>
                <TableCell className="text-muted-foreground max-w-[200px] truncate">
                  {row.cuisines}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Star className="w-3.5 h-3.5 text-warning fill-warning" />
                    <span className="font-mono text-foreground">{row.aggregate_rating.toFixed(1)}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right font-mono text-muted-foreground">
                  {row.votes.toLocaleString()}
                </TableCell>
                <TableCell className="text-right font-mono text-foreground">
                  {row.average_cost_for_two.toLocaleString()}
                </TableCell>
                <TableCell className="text-center">
                  <span
                    className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                      row.has_online_delivery
                        ? "bg-success/10 text-success"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {row.has_online_delivery ? "Yes" : "No"}
                  </span>
                </TableCell>
                <TableCell className="text-center">
                  <span
                    className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                      row.has_table_booking
                        ? "bg-primary/10 text-primary"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {row.has_table_booking ? "Yes" : "No"}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between px-4 py-3 border-t border-border/50">
        <p className="text-sm text-muted-foreground">
          Showing {startIndex + 1} to {Math.min(endIndex, data.length)} of{" "}
          {data.length} entries
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
            disabled={currentPage === 0}
            className="border-border/50"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm text-muted-foreground px-2">
            Page {currentPage + 1} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={currentPage >= totalPages - 1}
            className="border-border/50"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
