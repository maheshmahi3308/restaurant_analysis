import { useState } from "react";
import { CleanedRestaurantData } from "@/types/restaurant";
import { getRecommendations } from "@/utils/dataProcessing";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Sparkles, Star, MapPin, DollarSign } from "lucide-react";

interface Props {
  data: CleanedRestaurantData[];
  cities: string[];
  cuisines: string[];
}

export function Recommendations({ data, cities, cuisines }: Props) {
  const [preferences, setPreferences] = useState({
    city: "all",
    maxPrice: 5000,
    minRating: 3.5,
    cuisine: "",
  });
  const [recommendations, setRecommendations] = useState<CleanedRestaurantData[]>([]);

  const handleGetRecommendations = () => {
    const results = getRecommendations(data, preferences);
    setRecommendations(results);
  };

  return (
    <div className="glass-card rounded-xl p-6 animate-slide-up">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-xl bg-accent/10">
          <Sparkles className="w-6 h-6 text-accent" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-foreground">
            Restaurant Recommendations
          </h2>
          <p className="text-sm text-muted-foreground">
            Find the perfect restaurant based on your preferences
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <div>
          <Label className="text-muted-foreground text-sm mb-2 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            City
          </Label>
          <Select
            value={preferences.city}
            onValueChange={(value) =>
              setPreferences({ ...preferences, city: value })
            }
          >
            <SelectTrigger className="bg-secondary border-border/50">
              <SelectValue placeholder="Any City" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any City</SelectItem>
              {cities.slice(0, 50).map((city) => (
                <SelectItem key={city} value={city}>
                  {city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-muted-foreground text-sm mb-2">
            Cuisine Type
          </Label>
          <Input
            placeholder="e.g., Italian, Chinese"
            value={preferences.cuisine}
            onChange={(e) =>
              setPreferences({ ...preferences, cuisine: e.target.value })
            }
            className="bg-secondary border-border/50"
          />
        </div>

        <div>
          <Label className="text-muted-foreground text-sm mb-2 flex items-center gap-1">
            <DollarSign className="w-3.5 h-3.5" />
            Max Budget: {preferences.maxPrice}
          </Label>
          <Slider
            value={[preferences.maxPrice]}
            onValueChange={([value]) =>
              setPreferences({ ...preferences, maxPrice: value })
            }
            min={100}
            max={10000}
            step={100}
            className="mt-3"
          />
        </div>

        <div>
          <Label className="text-muted-foreground text-sm mb-2 flex items-center gap-1">
            <Star className="w-3.5 h-3.5" />
            Min Rating: {preferences.minRating}
          </Label>
          <Slider
            value={[preferences.minRating]}
            onValueChange={([value]) =>
              setPreferences({ ...preferences, minRating: value })
            }
            min={0}
            max={5}
            step={0.1}
            className="mt-3"
          />
        </div>

        <div className="flex items-end">
          <Button
            onClick={handleGetRecommendations}
            className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Get Recommendations
          </Button>
        </div>
      </div>

      {recommendations.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recommendations.map((restaurant, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors"
            >
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-semibold text-foreground line-clamp-1">
                  {restaurant.name}
                </h4>
                <div className="flex items-center gap-1 text-warning">
                  <Star className="w-4 h-4 fill-current" />
                  <span className="font-mono text-sm">
                    {restaurant.aggregate_rating.toFixed(1)}
                  </span>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-2 line-clamp-1">
                {restaurant.cuisines}
              </p>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {restaurant.city}
                </span>
                <span className="font-mono text-foreground">
                  {restaurant.average_cost_for_two}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {recommendations.length === 0 && (
        <p className="text-center text-muted-foreground py-8">
          Set your preferences and click "Get Recommendations" to find restaurants
        </p>
      )}
    </div>
  );
}
