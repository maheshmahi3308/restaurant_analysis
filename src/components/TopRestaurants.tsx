import { CleanedRestaurantData } from "@/types/restaurant";
import { Star, ThumbsUp, MapPin } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Props {
  highestRated: CleanedRestaurantData[];
  mostVoted: CleanedRestaurantData[];
}

export function TopRestaurants({ highestRated, mostVoted }: Props) {
  const RestaurantCard = ({
    restaurant,
    rank,
    showVotes,
  }: {
    restaurant: CleanedRestaurantData;
    rank: number;
    showVotes?: boolean;
  }) => (
    <div className="flex items-center gap-4 p-4 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors group">
      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
        #{rank}
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold text-foreground truncate group-hover:text-primary transition-colors">
          {restaurant.name}
        </h4>
        <p className="text-sm text-muted-foreground truncate">
          {restaurant.cuisines}
        </p>
        <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
          <MapPin className="w-3 h-3" />
          <span>{restaurant.city}</span>
        </div>
      </div>
      <div className="text-right shrink-0">
        <div className="flex items-center gap-1 text-warning mb-1">
          <Star className="w-4 h-4 fill-current" />
          <span className="font-mono font-semibold">
            {restaurant.aggregate_rating.toFixed(1)}
          </span>
        </div>
        {showVotes && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <ThumbsUp className="w-3 h-3" />
            <span>{restaurant.votes.toLocaleString()}</span>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="glass-card rounded-xl p-6 animate-slide-up">
      <Tabs defaultValue="rated" className="w-full">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">
            Top Restaurants
          </h3>
          <TabsList className="bg-secondary">
            <TabsTrigger value="rated" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Star className="w-4 h-4 mr-1" />
              Highest Rated
            </TabsTrigger>
            <TabsTrigger value="voted" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <ThumbsUp className="w-4 h-4 mr-1" />
              Most Voted
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="rated" className="mt-0">
          <div className="space-y-3 max-h-[500px] overflow-y-auto scrollbar-thin pr-2">
            {highestRated.map((r, idx) => (
              <RestaurantCard
                key={idx}
                restaurant={r}
                rank={idx + 1}
                showVotes
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="voted" className="mt-0">
          <div className="space-y-3 max-h-[500px] overflow-y-auto scrollbar-thin pr-2">
            {mostVoted.map((r, idx) => (
              <RestaurantCard
                key={idx}
                restaurant={r}
                rank={idx + 1}
                showVotes
              />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
