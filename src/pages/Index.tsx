import { useState, useCallback, useMemo, useEffect } from "react";
import Papa from "papaparse";
import { toast } from "sonner";
import {
  RestaurantData,
  CleanedRestaurantData,
  DatasetStats,
  DescriptiveStats,
  InsightData,
  MLModelResult,
  FilterOptions,
  Level1Analysis,
  Level2Analysis,
  GeospatialData,
} from "@/types/restaurant";
import {
  cleanColumnNames,
  removeDuplicates,
  handleMissingValues,
  cleanRestaurantData,
  calculateDatasetStats,
  calculateDescriptiveStats,
  generateInsights,
  filterData,
  generateLevel1Analysis,
  generateLevel2Analysis,
  generateGeospatialData,
} from "@/utils/dataProcessing";
import { trainModels } from "@/utils/mlModels";
import { Header } from "@/components/Header";
import { FileUpload } from "@/components/FileUpload";
import { StatCard } from "@/components/StatCard";
import { DataTable } from "@/components/DataTable";
import { FilterPanel } from "@/components/FilterPanel";
import { StatsOverview } from "@/components/StatsOverview";
import { TopRestaurants } from "@/components/TopRestaurants";
import { DataSummary } from "@/components/DataSummary";
import { ClassImbalance } from "@/components/ClassImbalance";
import { RatingDistribution } from "@/components/charts/RatingDistribution";
import { TopLocations } from "@/components/charts/TopLocations";
import { TopCuisines } from "@/components/charts/TopCuisines";
import { PriceRatingScatter } from "@/components/charts/PriceRatingScatter";
import { OnlineOrderPie } from "@/components/charts/OnlineOrderPie";
import { TableBookingPie } from "@/components/charts/TableBookingPie";
import { CorrelationHeatmap } from "@/components/charts/CorrelationHeatmap";
import { VotesDistribution } from "@/components/charts/VotesDistribution";
import { PriceRangeChart } from "@/components/charts/PriceRangeChart";
import { CountryDistribution } from "@/components/charts/CountryDistribution";
import { CityDistribution } from "@/components/charts/CityDistribution";
import { CuisineRatings } from "@/components/charts/CuisineRatings";
import { RestaurantMap } from "@/components/charts/RestaurantMap";
import { MLResults } from "@/components/MLResults";
import { Recommendations } from "@/components/Recommendations";
import { DownloadButtons } from "@/components/DownloadButtons";
import {
  Database,
  Rows3,
  Columns3,
  Star,
  DollarSign,
  ThumbsUp,
  MapPin,
  Utensils,
  Globe,
} from "lucide-react";

const Index = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [rawData, setRawData] = useState<RestaurantData[]>([]);
  const [cleanedData, setCleanedData] = useState<CleanedRestaurantData[]>([]);
  const [datasetStats, setDatasetStats] = useState<DatasetStats | null>(null);
  const [descriptiveStats, setDescriptiveStats] = useState<DescriptiveStats[]>([]);
  const [insights, setInsights] = useState<InsightData | null>(null);
  const [mlResults, setMlResults] = useState<MLModelResult[]>([]);
  const [level1, setLevel1] = useState<Level1Analysis | null>(null);
  const [level2, setLevel2] = useState<Level2Analysis | null>(null);
  const [geoData, setGeoData] = useState<GeospatialData | null>(null);
  const [filters, setFilters] = useState<FilterOptions>({
    location: "all",
    city: "all",
    minPrice: 0,
    maxPrice: 10000,
    onlineOrder: "all",
    tableBooking: "all",
    searchQuery: "",
    minRating: 0,
    priceRange: "all",
    countryCode: "all",
  });

  // Auto-load the dataset
  useEffect(() => {
    fetch("/data/Dataset.csv")
      .then((res) => res.text())
      .then((text) => {
        processCSV(text);
      })
      .catch(() => {
        // Dataset not found, show upload UI
      });
  }, []);

  const processCSV = (text: string) => {
    setIsLoading(true);
    toast.info("Processing dataset...");
    
    Papa.parse<RestaurantData>(text, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          toast.error("Error parsing CSV file");
          setIsLoading(false);
          return;
        }

        let data = results.data as RestaurantData[];
        toast.info(`Loaded ${data.length} rows. Cleaning data...`);
        
        data = cleanColumnNames(data);
        const beforeDedup = data.length;
        data = removeDuplicates(data);
        data = handleMissingValues(data);

        const stats = calculateDatasetStats(data);
        stats.duplicateRows = beforeDedup - data.length;

        const cleaned = cleanRestaurantData(data);
        const descStats = calculateDescriptiveStats(cleaned);
        const insightData = generateInsights(cleaned);
        const l1 = generateLevel1Analysis(cleaned, data);
        const l2 = generateLevel2Analysis(cleaned);
        const geo = generateGeospatialData(cleaned);

        toast.info("Training ML models...");
        const models = trainModels(cleaned);

        setRawData(data);
        setCleanedData(cleaned);
        setDatasetStats(stats);
        setDescriptiveStats(descStats);
        setInsights(insightData);
        setLevel1(l1);
        setLevel2(l2);
        setGeoData(geo);
        setMlResults(models);

        const maxPrice = Math.max(...cleaned.map((r) => r.average_cost_for_two));
        setFilters((prev) => ({ ...prev, maxPrice: Math.ceil(maxPrice / 100) * 100 }));

        toast.success(`Processed ${cleaned.length} restaurants from entire dataset!`);
        setIsLoading(false);
      },
    });
  };

  const handleFileUpload = useCallback((file: File) => {
    file.text().then(processCSV);
  }, []);

  const filteredData = useMemo(() => filterData(cleanedData, filters), [cleanedData, filters]);

  const uniqueCities = useMemo(() => [...new Set(cleanedData.map((r) => r.city))].sort(), [cleanedData]);
  const uniqueLocations = useMemo(() => [...new Set(cleanedData.map((r) => r.locality))].sort(), [cleanedData]);
  const uniqueCountries = useMemo(() => [...new Set(cleanedData.map((r) => r.country_code))].sort((a, b) => a - b), [cleanedData]);
  const uniqueCuisines = useMemo(() => {
    const all: string[] = [];
    cleanedData.forEach((r) => r.cuisines.split(",").forEach((c) => all.push(c.trim())));
    return [...new Set(all)].sort();
  }, [cleanedData]);

  const avgRating = useMemo(() => {
    const valid = cleanedData.filter((r) => r.aggregate_rating > 0);
    return valid.length > 0 ? valid.reduce((sum, r) => sum + r.aggregate_rating, 0) / valid.length : 0;
  }, [cleanedData]);

  const avgPrice = useMemo(() => {
    const valid = cleanedData.filter((r) => r.average_cost_for_two > 0);
    return valid.length > 0 ? valid.reduce((sum, r) => sum + r.average_cost_for_two, 0) / valid.length : 0;
  }, [cleanedData]);

  const totalVotes = useMemo(() => cleanedData.reduce((sum, r) => sum + r.votes, 0), [cleanedData]);
  const hasData = cleanedData.length > 0;

  return (
    <div className="min-h-screen bg-background">
      <Header hasData={hasData} />

      <main className="container mx-auto px-4 py-8">
        {!hasData ? (
          <FileUpload onFileUpload={handleFileUpload} isLoading={isLoading} />
        ) : (
          <div className="space-y-8">
            {/* Quick Stats */}
            <section className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
              <StatCard title="Total Rows" value={datasetStats?.totalRows || 0} icon={<Rows3 className="w-5 h-5" />} delay={0} />
              <StatCard title="Columns" value={datasetStats?.totalColumns || 0} icon={<Columns3 className="w-5 h-5" />} delay={50} />
              <StatCard title="Cities" value={uniqueCities.length} icon={<MapPin className="w-5 h-5" />} delay={100} />
              <StatCard title="Countries" value={uniqueCountries.length} icon={<Globe className="w-5 h-5" />} delay={125} />
              <StatCard title="Avg Rating" value={avgRating.toFixed(2)} icon={<Star className="w-5 h-5" />} delay={150} />
              <StatCard title="Avg Cost" value={avgPrice.toFixed(0)} icon={<DollarSign className="w-5 h-5" />} delay={200} />
              <StatCard title="Total Votes" value={totalVotes} icon={<ThumbsUp className="w-5 h-5" />} delay={250} />
              <StatCard title="Cuisines" value={uniqueCuisines.length} icon={<Utensils className="w-5 h-5" />} delay={275} />
            </section>

            <DownloadButtons data={cleanedData} mlResults={mlResults} />

            {/* Level 1: Data Summary */}
            {level1 && <DataSummary analysis={level1} />}

            {/* Level 2: Table Booking & Online Delivery Stats */}
            {level2 && (
              <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard title="Table Booking %" value={`${level2.tableBookingPercentage.toFixed(1)}%`} icon={<Utensils className="w-5 h-5" />} />
                <StatCard title="Online Delivery %" value={`${level2.onlineDeliveryPercentage.toFixed(1)}%`} icon={<Utensils className="w-5 h-5" />} />
                <StatCard title="Avg Rating (With Booking)" value={level2.avgRatingWithBooking.toFixed(2)} icon={<Star className="w-5 h-5" />} />
                <StatCard title="Avg Rating (No Booking)" value={level2.avgRatingWithoutBooking.toFixed(2)} icon={<Star className="w-5 h-5" />} />
              </section>
            )}

            {/* Class Imbalance Analysis */}
            {level1 && <ClassImbalance data={level1.classImbalance} />}

            <FilterPanel filters={filters} onFilterChange={setFilters} locations={uniqueLocations} maxPrice={Math.max(...cleanedData.map((r) => r.average_cost_for_two), 5000)} />

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                <Database className="w-5 h-5 text-primary" />
                Dataset Preview ({filteredData.length.toLocaleString()} restaurants)
              </h2>
              <DataTable data={filteredData} />
            </section>

            <StatsOverview stats={descriptiveStats} />

            {/* Charts Section */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <RatingDistribution data={cleanedData} />
              <VotesDistribution data={cleanedData} />
              {insights && <OnlineOrderPie data={insights.onlineOrderStats} />}
              {insights && <TableBookingPie data={insights.tableBookingStats} />}
              {insights && <TopLocations data={insights.topLocations} />}
              {insights && <TopCuisines data={insights.topCuisines} />}
              {insights && <PriceRangeChart distribution={insights.priceRangeDistribution} ratings={insights.priceRangeRatings} />}
              {geoData && <CityDistribution data={geoData.cityDistribution} />}
            </section>

            {/* Country Distribution */}
            {geoData && geoData.countryDistribution.length > 1 && (
              <CountryDistribution data={geoData.countryDistribution} />
            )}

            {/* Cuisine Ratings Analysis */}
            {insights && insights.cuisineRatings.length > 0 && (
              <CuisineRatings data={insights.cuisineRatings} />
            )}

            {/* Scatter Plots & Correlation */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {insights && <PriceRatingScatter data={insights.priceRatingCorrelation} />}
              {insights && <CorrelationHeatmap data={insights.correlationMatrix} />}
            </section>

            {/* Geospatial Map */}
            {geoData && geoData.restaurants.length > 0 && (
              <RestaurantMap restaurants={geoData.restaurants} />
            )}

            {insights && <TopRestaurants highestRated={insights.highestRatedRestaurants} mostVoted={insights.mostVotedRestaurants} />}

            <Recommendations data={cleanedData} cities={uniqueCities} cuisines={uniqueCuisines} />

            <MLResults results={mlResults} />

            <div className="flex justify-center pt-8">
              <button
                onClick={() => {
                  setRawData([]);
                  setCleanedData([]);
                  setDatasetStats(null);
                  setInsights(null);
                  setMlResults([]);
                  setLevel1(null);
                  setLevel2(null);
                  setGeoData(null);
                }}
                className="text-muted-foreground hover:text-foreground transition-colors text-sm underline"
              >
                Upload a different dataset
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-border/50 mt-16">
        <div className="container mx-auto px-4 py-8">
          <p className="text-center text-sm text-muted-foreground">
            Cognifyz Restaurant Analytics — Complete Analysis Dashboard (Levels 1-3)
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;