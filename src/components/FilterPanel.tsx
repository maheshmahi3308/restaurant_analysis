import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Search, MapPin, DollarSign, Star, Wifi } from "lucide-react";
import { FilterOptions } from "@/types/restaurant";

interface FilterPanelProps {
  filters: FilterOptions;
  onFilterChange: (filters: FilterOptions) => void;
  locations: string[];
  maxPrice: number;
}

export function FilterPanel({
  filters,
  onFilterChange,
  locations,
  maxPrice,
}: FilterPanelProps) {
  return (
    <div className="glass-card rounded-xl p-6 animate-slide-up">
      <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
        <Search className="w-5 h-5 text-primary" />
        Filters & Search
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Search */}
        <div className="lg:col-span-2">
          <Label className="text-muted-foreground text-sm mb-2 block">
            Search Restaurants
          </Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, cuisine, or location..."
              value={filters.searchQuery}
              onChange={(e) =>
                onFilterChange({ ...filters, searchQuery: e.target.value })
              }
              className="pl-10 bg-secondary border-border/50 focus:border-primary"
            />
          </div>
        </div>

        {/* Location */}
        <div>
          <Label className="text-muted-foreground text-sm mb-2 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            Location
          </Label>
          <Select
            value={filters.location}
            onValueChange={(value) =>
              onFilterChange({ ...filters, location: value })
            }
          >
            <SelectTrigger className="bg-secondary border-border/50">
              <SelectValue placeholder="All Locations" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Locations</SelectItem>
              {locations.map((loc) => (
                <SelectItem key={loc} value={loc}>
                  {loc}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Online Order */}
        <div>
          <Label className="text-muted-foreground text-sm mb-2 flex items-center gap-1">
            <Wifi className="w-3.5 h-3.5" />
            Online Order
          </Label>
          <Select
            value={filters.onlineOrder}
            onValueChange={(value) =>
              onFilterChange({ ...filters, onlineOrder: value })
            }
          >
            <SelectTrigger className="bg-secondary border-border/50">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="yes">Yes</SelectItem>
              <SelectItem value="no">No</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Min Rating */}
        <div>
          <Label className="text-muted-foreground text-sm mb-2 flex items-center gap-1">
            <Star className="w-3.5 h-3.5" />
            Min Rating: {filters.minRating.toFixed(1)}
          </Label>
          <Slider
            value={[filters.minRating]}
            onValueChange={([value]) =>
              onFilterChange({ ...filters, minRating: value })
            }
            min={0}
            max={5}
            step={0.1}
            className="mt-3"
          />
        </div>
      </div>

      {/* Price Range */}
      <div className="mt-4">
        <Label className="text-muted-foreground text-sm mb-2 flex items-center gap-1">
          <DollarSign className="w-3.5 h-3.5" />
          Price Range: ₹{filters.minPrice.toLocaleString()} - ₹
          {filters.maxPrice.toLocaleString()}
        </Label>
        <div className="flex gap-4 mt-2">
          <Slider
            value={[filters.minPrice, filters.maxPrice]}
            onValueChange={([min, max]) =>
              onFilterChange({ ...filters, minPrice: min, maxPrice: max })
            }
            min={0}
            max={maxPrice}
            step={50}
            className="flex-1"
          />
        </div>
      </div>
    </div>
  );
}
