import {
  RestaurantData,
  CleanedRestaurantData,
  DatasetStats,
  DescriptiveStats,
  InsightData,
  Level1Analysis,
  Level2Analysis,
  GeospatialData,
} from "@/types/restaurant";
import * as ss from "simple-statistics";

export function cleanColumnNames(data: RestaurantData[]): RestaurantData[] {
  if (data.length === 0) return data;

  return data.map((row) => {
    const cleanedRow: RestaurantData = {};
    Object.keys(row).forEach((key) => {
      const cleanKey = key
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "_")
        .replace(/[^a-z0-9_]/g, "");
      cleanedRow[cleanKey] = row[key];
    });
    return cleanedRow;
  });
}

export function parseNumericValue(value: string | number | null): number {
  if (value === null || value === undefined || value === "") return NaN;
  if (typeof value === "number") return value;

  const strValue = String(value).trim();
  const currencyMatch = strValue.match(/[\$₹€£]?\s*([\d,]+\.?\d*)/);
  if (currencyMatch) {
    return parseFloat(currencyMatch[1].replace(/,/g, ""));
  }
  const parsed = parseFloat(strValue.replace(/,/g, ""));
  return isNaN(parsed) ? NaN : parsed;
}

export function removeDuplicates(data: RestaurantData[]): RestaurantData[] {
  const seen = new Set<string>();
  return data.filter((row) => {
    const key = JSON.stringify(row);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function handleMissingValues(data: RestaurantData[]): RestaurantData[] {
  if (data.length === 0) return data;
  const columns = Object.keys(data[0]);
  
  const columnStats: { [key: string]: { mean: number; mode: string | number } } = {};
  columns.forEach((col) => {
    const values = data.map((row) => row[col]).filter((v) => v !== null && v !== undefined && v !== "");
    const numericValues = values.map((v) => parseNumericValue(v as string | number)).filter((v) => !isNaN(v));
    
    if (numericValues.length > 0) {
      columnStats[col] = { mean: ss.mean(numericValues), mode: ss.mode(numericValues) };
    } else {
      const counts: { [key: string]: number } = {};
      values.forEach((v) => {
        const key = String(v);
        counts[key] = (counts[key] || 0) + 1;
      });
      const mode = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || "";
      columnStats[col] = { mean: NaN, mode };
    }
  });

  return data.map((row) => {
    const newRow: RestaurantData = { ...row };
    columns.forEach((col) => {
      if (newRow[col] === null || newRow[col] === undefined || newRow[col] === "") {
        const stats = columnStats[col];
        newRow[col] = !isNaN(stats.mean) ? stats.mean : stats.mode;
      }
    });
    return newRow;
  });
}

export function cleanRestaurantData(data: RestaurantData[]): CleanedRestaurantData[] {
  return data.map((row) => {
    const findColumn = (patterns: string[]): string | null => {
      const keys = Object.keys(row);
      for (const pattern of patterns) {
        const found = keys.find((k) => k.toLowerCase().includes(pattern.toLowerCase()));
        if (found) return found;
      }
      return null;
    };

    const parseBoolean = (val: string | number | boolean | null): boolean => {
      if (typeof val === "boolean") return val;
      if (val === null || val === undefined) return false;
      const strVal = String(val).toLowerCase().trim();
      return strVal === "yes" || strVal === "true" || strVal === "1";
    };

    const idCol = findColumn(["restaurant_id", "restaurantid", "id"]);
    const nameCol = findColumn(["restaurant_name", "name"]);
    const countryCol = findColumn(["country_code", "countrycode"]);
    const cityCol = findColumn(["city"]);
    const addressCol = findColumn(["address"]);
    const localityCol = findColumn(["locality"]);
    const longitudeCol = findColumn(["longitude", "lng", "long"]);
    const latitudeCol = findColumn(["latitude", "lat"]);
    const cuisineCol = findColumn(["cuisines", "cuisine"]);
    const costCol = findColumn(["average_cost", "cost_for_two", "averagecostfortwo"]);
    const currencyCol = findColumn(["currency"]);
    const tableBookingCol = findColumn(["has_table_booking", "tablebooking", "table_booking"]);
    const onlineDeliveryCol = findColumn(["has_online_delivery", "onlinedelivery", "online_delivery"]);
    const deliveringNowCol = findColumn(["is_delivering_now", "deliveringnow"]);
    const priceRangeCol = findColumn(["price_range", "pricerange"]);
    const ratingCol = findColumn(["aggregate_rating", "rating", "aggregaterating"]);
    const ratingColorCol = findColumn(["rating_color", "ratingcolor"]);
    const ratingTextCol = findColumn(["rating_text", "ratingtext"]);
    const votesCol = findColumn(["votes"]);

    const name = nameCol ? String(row[nameCol] || "Unknown") : "Unknown";
    const address = addressCol ? String(row[addressCol] || "") : "";
    const cuisines = cuisineCol ? String(row[cuisineCol] || "Unknown") : "Unknown";

    const cleaned: CleanedRestaurantData = {
      restaurant_id: idCol ? parseNumericValue(row[idCol] as string | number) || 0 : 0,
      name,
      country_code: countryCol ? parseNumericValue(row[countryCol] as string | number) || 0 : 0,
      city: cityCol ? String(row[cityCol] || "Unknown") : "Unknown",
      address,
      locality: localityCol ? String(row[localityCol] || "Unknown") : "Unknown",
      longitude: longitudeCol ? parseNumericValue(row[longitudeCol] as string | number) || 0 : 0,
      latitude: latitudeCol ? parseNumericValue(row[latitudeCol] as string | number) || 0 : 0,
      cuisines,
      average_cost_for_two: costCol ? parseNumericValue(row[costCol] as string | number) || 0 : 0,
      currency: currencyCol ? String(row[currencyCol] || "") : "",
      has_table_booking: tableBookingCol ? parseBoolean(row[tableBookingCol]) : false,
      has_online_delivery: onlineDeliveryCol ? parseBoolean(row[onlineDeliveryCol]) : false,
      is_delivering_now: deliveringNowCol ? parseBoolean(row[deliveringNowCol]) : false,
      price_range: priceRangeCol ? parseNumericValue(row[priceRangeCol] as string | number) || 1 : 1,
      aggregate_rating: ratingCol ? parseNumericValue(row[ratingCol] as string | number) || 0 : 0,
      rating_color: ratingColorCol ? String(row[ratingColorCol] || "White") : "White",
      rating_text: ratingTextCol ? String(row[ratingTextCol] || "Not rated") : "Not rated",
      votes: votesCol ? parseNumericValue(row[votesCol] as string | number) || 0 : 0,
      // Feature Engineering
      name_length: name.length,
      address_length: address.length,
      cuisine_count: cuisines.split(",").length,
    };

    return cleaned;
  });
}

export function calculateDatasetStats(data: RestaurantData[]): DatasetStats {
  if (data.length === 0) {
    return { totalRows: 0, totalColumns: 0, numericColumns: [], categoricalColumns: [], missingValues: {}, duplicateRows: 0 };
  }

  const columns = Object.keys(data[0]);
  const numericColumns: string[] = [];
  const categoricalColumns: string[] = [];
  const missingValues: { [key: string]: number } = {};

  columns.forEach((col) => {
    const values = data.map((row) => row[col]);
    const numericCount = values.filter((v) => !isNaN(parseNumericValue(v as string | number))).length;
    const missing = values.filter((v) => v === null || v === undefined || v === "").length;
    missingValues[col] = missing;
    if (numericCount > values.length * 0.5) {
      numericColumns.push(col);
    } else {
      categoricalColumns.push(col);
    }
  });

  const seen = new Set<string>();
  let duplicates = 0;
  data.forEach((row) => {
    const key = JSON.stringify(row);
    if (seen.has(key)) duplicates++;
    seen.add(key);
  });

  return { totalRows: data.length, totalColumns: columns.length, numericColumns, categoricalColumns, missingValues, duplicateRows: duplicates };
}

export function calculateDescriptiveStats(data: CleanedRestaurantData[]): DescriptiveStats[] {
  const numericCols = ["aggregate_rating", "votes", "average_cost_for_two", "price_range", "name_length", "cuisine_count"];
  const stats: DescriptiveStats[] = [];

  numericCols.forEach((col) => {
    const values = data
      .map((row) => row[col] as number)
      .filter((v) => typeof v === "number" && !isNaN(v));

    if (values.length > 0) {
      const sorted = [...values].sort((a, b) => a - b);
      const q1Idx = Math.floor(sorted.length * 0.25);
      const q3Idx = Math.floor(sorted.length * 0.75);
      
      stats.push({
        column: col.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()),
        count: values.length,
        mean: ss.mean(values),
        std: ss.standardDeviation(values),
        min: ss.min(values),
        max: ss.max(values),
        median: ss.median(values),
        q1: sorted[q1Idx],
        q3: sorted[q3Idx],
      });
    }
  });

  return stats;
}

export function generateLevel1Analysis(data: CleanedRestaurantData[], rawData: RestaurantData[]): Level1Analysis {
  const columns = rawData.length > 0 ? Object.keys(rawData[0]) : [];
  
  const missingValues = columns.map((col) => {
    const missing = rawData.filter((r) => r[col] === null || r[col] === undefined || r[col] === "").length;
    return { column: col, missing, percentage: (missing / rawData.length) * 100 };
  });

  const dataTypes = columns.map((col) => {
    const sample = rawData[0]?.[col];
    const sampleStr = String(sample || "");
    let type = "string";
    if (!isNaN(parseNumericValue(sample as string | number))) type = "number";
    else if (sampleStr.toLowerCase() === "yes" || sampleStr.toLowerCase() === "no") type = "boolean";
    return { column: col, type, sample: sampleStr.substring(0, 30) };
  });

  // Rating distribution for target variable analysis
  const ratingBuckets: { [key: string]: number } = {};
  data.forEach((r) => {
    const bucket = r.aggregate_rating === 0 ? "Not Rated" : 
                   r.aggregate_rating < 2 ? "Poor (0-2)" :
                   r.aggregate_rating < 3 ? "Average (2-3)" :
                   r.aggregate_rating < 4 ? "Good (3-4)" : "Excellent (4-5)";
    ratingBuckets[bucket] = (ratingBuckets[bucket] || 0) + 1;
  });

  const ratingDistribution = Object.entries(ratingBuckets).map(([rating, count]) => ({
    rating,
    count,
    percentage: (count / data.length) * 100,
  }));

  // Class imbalance analysis
  const classImbalance = ratingDistribution.map((r) => ({
    category: r.rating,
    count: r.count,
    percentage: r.percentage,
  }));

  return {
    rowCount: rawData.length,
    columnCount: columns.length,
    columns,
    missingValues,
    dataTypes,
    ratingDistribution,
    classImbalance,
  };
}

export function generateLevel2Analysis(data: CleanedRestaurantData[]): Level2Analysis {
  const withBooking = data.filter((r) => r.has_table_booking);
  const withoutBooking = data.filter((r) => !r.has_table_booking);
  const withDelivery = data.filter((r) => r.has_online_delivery);

  const tableBookingPercentage = (withBooking.length / data.length) * 100;
  const onlineDeliveryPercentage = (withDelivery.length / data.length) * 100;

  const avgRatingWithBooking = withBooking.length > 0 
    ? ss.mean(withBooking.map((r) => r.aggregate_rating)) 
    : 0;
  const avgRatingWithoutBooking = withoutBooking.length > 0 
    ? ss.mean(withoutBooking.map((r) => r.aggregate_rating)) 
    : 0;

  // Online delivery by price range
  const priceRanges = [1, 2, 3, 4];
  const onlineDeliveryByPriceRange = priceRanges.map((pr) => {
    const inRange = data.filter((r) => r.price_range === pr);
    const withDel = inRange.filter((r) => r.has_online_delivery);
    return {
      priceRange: pr,
      percentage: inRange.length > 0 ? (withDel.length / inRange.length) * 100 : 0,
      count: inRange.length,
    };
  });

  // Most common price range
  const priceRangeCounts: { [key: number]: number } = {};
  data.forEach((r) => {
    priceRangeCounts[r.price_range] = (priceRangeCounts[r.price_range] || 0) + 1;
  });
  const mostCommonPriceRange = parseInt(
    Object.entries(priceRangeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "1"
  );

  // Price range ratings with colors
  const priceRangeRatings = priceRanges.map((pr) => {
    const inRange = data.filter((r) => r.price_range === pr && r.aggregate_rating > 0);
    const avgRating = inRange.length > 0 ? ss.mean(inRange.map((r) => r.aggregate_rating)) : 0;
    const colorCounts: { [key: string]: number } = {};
    inRange.forEach((r) => {
      colorCounts[r.rating_color] = (colorCounts[r.rating_color] || 0) + 1;
    });
    const dominantColor = Object.entries(colorCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "White";
    return { priceRange: pr, avgRating, ratingColor: dominantColor };
  });

  const highestRatedPriceRangeColor = priceRangeRatings
    .sort((a, b) => b.avgRating - a.avgRating)[0]?.ratingColor || "Green";

  return {
    tableBookingPercentage,
    onlineDeliveryPercentage,
    avgRatingWithBooking,
    avgRatingWithoutBooking,
    onlineDeliveryByPriceRange,
    mostCommonPriceRange,
    priceRangeRatings,
    highestRatedPriceRangeColor,
  };
}

export function generateGeospatialData(data: CleanedRestaurantData[]): GeospatialData {
  const validLocations = data.filter(
    (r) => r.latitude !== 0 && r.longitude !== 0 && !isNaN(r.latitude) && !isNaN(r.longitude)
  );

  const restaurants = validLocations.slice(0, 500).map((r) => ({
    lat: r.latitude,
    lng: r.longitude,
    name: r.name,
    rating: r.aggregate_rating,
    city: r.city,
  }));

  // City distribution
  const cityStats: { [key: string]: { count: number; totalRating: number } } = {};
  data.forEach((r) => {
    if (!cityStats[r.city]) cityStats[r.city] = { count: 0, totalRating: 0 };
    cityStats[r.city].count++;
    cityStats[r.city].totalRating += r.aggregate_rating;
  });
  const cityDistribution = Object.entries(cityStats)
    .map(([city, stats]) => ({
      city,
      count: stats.count,
      avgRating: stats.totalRating / stats.count,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);

  // Country distribution
  const countryStats: { [key: number]: { count: number; totalRating: number } } = {};
  data.forEach((r) => {
    if (!countryStats[r.country_code]) countryStats[r.country_code] = { count: 0, totalRating: 0 };
    countryStats[r.country_code].count++;
    countryStats[r.country_code].totalRating += r.aggregate_rating;
  });
  const countryDistribution = Object.entries(countryStats)
    .map(([code, stats]) => ({
      country: parseInt(code),
      count: stats.count,
      avgRating: stats.totalRating / stats.count,
    }))
    .sort((a, b) => b.count - a.count);

  // Location-rating correlation (using latitude as proxy for geographic variation)
  let locationRatingCorrelation = 0;
  if (validLocations.length > 10) {
    try {
      const lats = validLocations.map((r) => r.latitude);
      const ratings = validLocations.map((r) => r.aggregate_rating);
      locationRatingCorrelation = ss.sampleCorrelation(lats, ratings);
    } catch {
      locationRatingCorrelation = 0;
    }
  }

  return { restaurants, cityDistribution, countryDistribution, locationRatingCorrelation };
}

export function generateInsights(data: CleanedRestaurantData[]): InsightData {
  // Top locations
  const locationCounts: { [key: string]: number } = {};
  data.forEach((row) => {
    locationCounts[row.locality] = (locationCounts[row.locality] || 0) + 1;
  });
  const topLocations = Object.entries(locationCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([name, count]) => ({ name, count }));

  // Top cities
  const cityCounts: { [key: string]: number } = {};
  data.forEach((row) => {
    cityCounts[row.city] = (cityCounts[row.city] || 0) + 1;
  });
  const topCities = Object.entries(cityCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([name, count]) => ({ name, count }));

  // Top countries
  const countryCounts: { [key: number]: number } = {};
  data.forEach((row) => {
    countryCounts[row.country_code] = (countryCounts[row.country_code] || 0) + 1;
  });
  const topCountries = Object.entries(countryCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([code, count]) => ({ code: parseInt(code), count }));

  // Top cuisines
  const cuisineCounts: { [key: string]: number } = {};
  data.forEach((row) => {
    row.cuisines.split(",").forEach((c) => {
      const cuisine = c.trim();
      if (cuisine && cuisine !== "Unknown") {
        cuisineCounts[cuisine] = (cuisineCounts[cuisine] || 0) + 1;
      }
    });
  });
  const topCuisines = Object.entries(cuisineCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([name, count]) => ({ name, count }));

  // Cuisine ratings analysis
  const cuisineStats: { [key: string]: { totalRating: number; count: number; totalVotes: number } } = {};
  data.forEach((row) => {
    row.cuisines.split(",").forEach((c) => {
      const cuisine = c.trim();
      if (cuisine && cuisine !== "Unknown" && row.aggregate_rating > 0) {
        if (!cuisineStats[cuisine]) cuisineStats[cuisine] = { totalRating: 0, count: 0, totalVotes: 0 };
        cuisineStats[cuisine].totalRating += row.aggregate_rating;
        cuisineStats[cuisine].count++;
        cuisineStats[cuisine].totalVotes += row.votes;
      }
    });
  });
  const cuisineRatings = Object.entries(cuisineStats)
    .filter(([_, stats]) => stats.count >= 10)
    .map(([cuisine, stats]) => ({
      cuisine,
      avgRating: stats.totalRating / stats.count,
      count: stats.count,
      totalVotes: stats.totalVotes,
    }))
    .sort((a, b) => b.avgRating - a.avgRating)
    .slice(0, 20);

  // Highest rated restaurants
  const highestRatedRestaurants = [...data]
    .filter((r) => r.aggregate_rating > 0)
    .sort((a, b) => b.aggregate_rating - a.aggregate_rating)
    .slice(0, 10);

  // Most voted restaurants
  const mostVotedRestaurants = [...data]
    .filter((r) => r.votes > 0)
    .sort((a, b) => b.votes - a.votes)
    .slice(0, 10);

  // Online order & table booking stats
  const onlineYes = data.filter((r) => r.has_online_delivery).length;
  const tableYes = data.filter((r) => r.has_table_booking).length;

  const onlineOrderStats = [
    { label: "Yes", value: onlineYes },
    { label: "No", value: data.length - onlineYes },
  ];

  const tableBookingStats = [
    { label: "Yes", value: tableYes },
    { label: "No", value: data.length - tableYes },
  ];

  // Price vs Rating correlation
  const priceRatingCorrelation = data
    .filter((r) => r.average_cost_for_two > 0 && r.aggregate_rating > 0)
    .slice(0, 500)
    .map((r) => ({ price: r.average_cost_for_two, rating: r.aggregate_rating }));

  // Rating distribution by color
  const ratingColorCounts: { [key: string]: number } = {};
  data.forEach((r) => {
    ratingColorCounts[r.rating_text] = (ratingColorCounts[r.rating_text] || 0) + 1;
  });
  const ratingDistribution = Object.entries(ratingColorCounts)
    .map(([rating, count]) => ({ rating, count, color: rating }));

  // Price range distribution
  const priceRangeCounts: { [key: number]: number } = {};
  data.forEach((r) => {
    priceRangeCounts[r.price_range] = (priceRangeCounts[r.price_range] || 0) + 1;
  });
  const priceRangeDistribution = Object.entries(priceRangeCounts)
    .map(([range, count]) => ({ range: parseInt(range), count }));

  // Price range ratings
  const priceRangeStats: { [key: number]: { total: number; count: number } } = {};
  data.forEach((r) => {
    if (r.aggregate_rating > 0) {
      if (!priceRangeStats[r.price_range]) priceRangeStats[r.price_range] = { total: 0, count: 0 };
      priceRangeStats[r.price_range].total += r.aggregate_rating;
      priceRangeStats[r.price_range].count++;
    }
  });
  const priceRangeRatings = Object.entries(priceRangeStats)
    .map(([range, stats]) => ({
      range: parseInt(range),
      avgRating: stats.total / stats.count,
      count: stats.count,
    }));

  // Correlation matrix
  const numericData = data.filter((r) => r.aggregate_rating > 0 && r.votes > 0 && r.average_cost_for_two > 0);
  const correlationMatrix: { x: string; y: string; value: number }[] = [];
  const cols = ["aggregate_rating", "votes", "average_cost_for_two", "price_range"];

  cols.forEach((x) => {
    cols.forEach((y) => {
      if (numericData.length > 2) {
        const xVals = numericData.map((r) => r[x] as number);
        const yVals = numericData.map((r) => r[y] as number);
        try {
          const corr = ss.sampleCorrelation(xVals, yVals);
          correlationMatrix.push({ x, y, value: isNaN(corr) ? 0 : corr });
        } catch {
          correlationMatrix.push({ x, y, value: x === y ? 1 : 0 });
        }
      } else {
        correlationMatrix.push({ x, y, value: x === y ? 1 : 0 });
      }
    });
  });

  return {
    topLocations,
    topCuisines,
    topCities,
    topCountries,
    highestRatedRestaurants,
    mostVotedRestaurants,
    onlineOrderStats,
    tableBookingStats,
    priceRatingCorrelation,
    correlationMatrix,
    ratingDistribution,
    priceRangeDistribution,
    priceRangeRatings,
    cuisineRatings,
  };
}

export function filterData(
  data: CleanedRestaurantData[],
  filters: {
    location?: string;
    city?: string;
    minPrice?: number;
    maxPrice?: number;
    onlineOrder?: string;
    tableBooking?: string;
    searchQuery?: string;
    minRating?: number;
    priceRange?: string;
    countryCode?: string;
  }
): CleanedRestaurantData[] {
  return data.filter((row) => {
    if (filters.location && filters.location !== "all" && row.locality !== filters.location) return false;
    if (filters.city && filters.city !== "all" && row.city !== filters.city) return false;
    if (filters.countryCode && filters.countryCode !== "all" && row.country_code !== parseInt(filters.countryCode)) return false;
    if (filters.minPrice !== undefined && row.average_cost_for_two < filters.minPrice) return false;
    if (filters.maxPrice !== undefined && row.average_cost_for_two > filters.maxPrice) return false;
    if (filters.onlineOrder && filters.onlineOrder !== "all") {
      const expected = filters.onlineOrder === "yes";
      if (row.has_online_delivery !== expected) return false;
    }
    if (filters.tableBooking && filters.tableBooking !== "all") {
      const expected = filters.tableBooking === "yes";
      if (row.has_table_booking !== expected) return false;
    }
    if (filters.priceRange && filters.priceRange !== "all" && row.price_range !== parseInt(filters.priceRange)) return false;
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      if (!row.name.toLowerCase().includes(query) && !row.cuisines.toLowerCase().includes(query) && !row.city.toLowerCase().includes(query)) return false;
    }
    if (filters.minRating !== undefined && row.aggregate_rating < filters.minRating) return false;
    return true;
  });
}

export function getRecommendations(
  data: CleanedRestaurantData[],
  preferences: { city?: string; maxPrice?: number; minRating?: number; cuisine?: string }
): CleanedRestaurantData[] {
  let filtered = [...data];

  if (preferences.city && preferences.city !== "all") {
    filtered = filtered.filter((r) => r.city === preferences.city);
  }
  if (preferences.maxPrice) {
    filtered = filtered.filter((r) => r.average_cost_for_two <= preferences.maxPrice);
  }
  if (preferences.minRating) {
    filtered = filtered.filter((r) => r.aggregate_rating >= preferences.minRating);
  }
  if (preferences.cuisine) {
    filtered = filtered.filter((r) => r.cuisines.toLowerCase().includes(preferences.cuisine!.toLowerCase()));
  }

  return filtered.sort((a, b) => b.aggregate_rating - a.aggregate_rating).slice(0, 10);
}
