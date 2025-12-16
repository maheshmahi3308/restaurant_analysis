export interface RestaurantData {
  [key: string]: string | number | boolean | null;
}

export interface CleanedRestaurantData {
  restaurant_id: number;
  name: string;
  country_code: number;
  city: string;
  address: string;
  locality: string;
  longitude: number;
  latitude: number;
  cuisines: string;
  average_cost_for_two: number;
  currency: string;
  has_table_booking: boolean;
  has_online_delivery: boolean;
  is_delivering_now: boolean;
  price_range: number;
  aggregate_rating: number;
  rating_color: string;
  rating_text: string;
  votes: number;
  name_length: number;
  address_length: number;
  cuisine_count: number;
  [key: string]: string | number | boolean | null;
}

export interface DatasetStats {
  totalRows: number;
  totalColumns: number;
  numericColumns: string[];
  categoricalColumns: string[];
  missingValues: { [key: string]: number };
  duplicateRows: number;
}

export interface DescriptiveStats {
  column: string;
  count: number;
  mean: number;
  std: number;
  min: number;
  max: number;
  median: number;
  q1?: number;
  q3?: number;
}

export interface InsightData {
  topLocations: { name: string; count: number }[];
  topCuisines: { name: string; count: number }[];
  topCities: { name: string; count: number }[];
  topCountries: { code: number; count: number }[];
  highestRatedRestaurants: CleanedRestaurantData[];
  mostVotedRestaurants: CleanedRestaurantData[];
  onlineOrderStats: { label: string; value: number }[];
  tableBookingStats: { label: string; value: number }[];
  priceRatingCorrelation: { price: number; rating: number }[];
  correlationMatrix: { x: string; y: string; value: number }[];
  ratingDistribution: { rating: string; count: number; color: string }[];
  priceRangeDistribution: { range: number; count: number }[];
  priceRangeRatings: { range: number; avgRating: number; count: number }[];
  cuisineRatings: { cuisine: string; avgRating: number; count: number; totalVotes: number }[];
}

export interface MLModelResult {
  modelName: string;
  r2Score: number;
  mae: number;
  mse: number;
  rmse: number;
  featureImportance: { feature: string; importance: number }[];
  predictions: number[];
  actual: number[];
}

export interface FilterOptions {
  location: string;
  city: string;
  minPrice: number;
  maxPrice: number;
  onlineOrder: string;
  tableBooking: string;
  searchQuery: string;
  minRating: number;
  priceRange: string;
  countryCode: string;
}

export interface Level1Analysis {
  rowCount: number;
  columnCount: number;
  columns: string[];
  missingValues: { column: string; missing: number; percentage: number }[];
  dataTypes: { column: string; type: string; sample: string }[];
  ratingDistribution: { rating: string; count: number; percentage: number }[];
  classImbalance: { category: string; count: number; percentage: number }[];
}

export interface Level2Analysis {
  tableBookingPercentage: number;
  onlineDeliveryPercentage: number;
  avgRatingWithBooking: number;
  avgRatingWithoutBooking: number;
  onlineDeliveryByPriceRange: { priceRange: number; percentage: number; count: number }[];
  mostCommonPriceRange: number;
  priceRangeRatings: { priceRange: number; avgRating: number; ratingColor: string }[];
  highestRatedPriceRangeColor: string;
}

export interface GeospatialData {
  restaurants: { lat: number; lng: number; name: string; rating: number; city: string }[];
  cityDistribution: { city: string; count: number; avgRating: number }[];
  countryDistribution: { country: number; count: number; avgRating: number }[];
  locationRatingCorrelation: number;
}
