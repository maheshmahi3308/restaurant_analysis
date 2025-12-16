import { CleanedRestaurantData, MLModelResult } from "@/types/restaurant";
import * as ss from "simple-statistics";

interface TrainingData {
  features: number[][];
  target: number[];
  featureNames: string[];
}

function prepareTrainingData(data: CleanedRestaurantData[]): TrainingData {
  const validData = data.filter(
    (r) => r.aggregate_rating > 0 && r.votes >= 0 && r.average_cost_for_two >= 0
  );

  const featureNames = [
    "votes",
    "average_cost_for_two",
    "price_range",
    "has_online_delivery",
    "has_table_booking",
    "name_length",
    "cuisine_count",
  ];

  const features = validData.map((r) => [
    Math.log1p(r.votes),
    Math.log1p(r.average_cost_for_two),
    r.price_range,
    r.has_online_delivery ? 1 : 0,
    r.has_table_booking ? 1 : 0,
    r.name_length,
    r.cuisine_count,
  ]);

  const target = validData.map((r) => r.aggregate_rating);

  return { features, target, featureNames };
}

function trainTestSplit(
  features: number[][],
  target: number[],
  testSize: number = 0.2
): { trainX: number[][]; testX: number[][]; trainY: number[]; testY: number[] } {
  const n = features.length;
  const testCount = Math.floor(n * testSize);
  const indices = Array.from({ length: n }, (_, i) => i);

  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  const testIndices = new Set(indices.slice(0, testCount));
  const trainX: number[][] = [], testX: number[][] = [], trainY: number[] = [], testY: number[] = [];

  for (let i = 0; i < n; i++) {
    if (testIndices.has(i)) {
      testX.push(features[i]);
      testY.push(target[i]);
    } else {
      trainX.push(features[i]);
      trainY.push(target[i]);
    }
  }

  return { trainX, testX, trainY, testY };
}

function calculateMetrics(actual: number[], predicted: number[]): { r2: number; mae: number; mse: number; rmse: number } {
  const n = actual.length;
  if (n === 0) return { r2: 0, mae: 0, mse: 0, rmse: 0 };

  const meanActual = ss.mean(actual);
  let ssRes = 0, ssTot = 0, absError = 0, sqError = 0;

  for (let i = 0; i < n; i++) {
    const diff = actual[i] - predicted[i];
    ssRes += diff * diff;
    ssTot += (actual[i] - meanActual) ** 2;
    absError += Math.abs(diff);
    sqError += diff * diff;
  }

  const r2 = ssTot === 0 ? 0 : 1 - ssRes / ssTot;
  const mae = absError / n;
  const mse = sqError / n;
  const rmse = Math.sqrt(mse);

  return { r2, mae, mse, rmse };
}

function linearRegression(trainX: number[][], trainY: number[], testX: number[][]): { predictions: number[]; coefficients: number[] } {
  const n = trainX.length;
  const p = trainX[0].length;
  const X = trainX.map((row) => [1, ...row]);
  const XTest = testX.map((row) => [1, ...row]);

  const learningRate = 0.01;
  const iterations = 1000;
  const coefficients = new Array(p + 1).fill(0);

  for (let iter = 0; iter < iterations; iter++) {
    const gradients = new Array(p + 1).fill(0);
    for (let i = 0; i < n; i++) {
      let pred = 0;
      for (let j = 0; j <= p; j++) pred += coefficients[j] * X[i][j];
      const error = pred - trainY[i];
      for (let j = 0; j <= p; j++) gradients[j] += (error * X[i][j]) / n;
    }
    for (let j = 0; j <= p; j++) coefficients[j] -= learningRate * gradients[j];
  }

  const predictions = XTest.map((row) => {
    let pred = 0;
    for (let j = 0; j <= p; j++) pred += coefficients[j] * row[j];
    return Math.max(0, Math.min(5, pred));
  });

  return { predictions, coefficients: coefficients.slice(1) };
}

function randomForest(trainX: number[][], trainY: number[], testX: number[][], numTrees: number = 20): { predictions: number[]; featureImportance: number[] } {
  const p = trainX[0].length;
  const n = trainX.length;
  const trees: { featureIdx: number; threshold: number; leftVal: number; rightVal: number }[] = [];

  for (let t = 0; t < numTrees; t++) {
    const sampleIndices: number[] = [];
    for (let i = 0; i < n; i++) sampleIndices.push(Math.floor(Math.random() * n));

    const featureIdx = Math.floor(Math.random() * p);
    const featureVals = sampleIndices.map((i) => trainX[i][featureIdx]);
    const threshold = ss.median(featureVals);

    const leftIndices = sampleIndices.filter((i) => trainX[i][featureIdx] <= threshold);
    const rightIndices = sampleIndices.filter((i) => trainX[i][featureIdx] > threshold);

    const leftVal = leftIndices.length > 0 ? ss.mean(leftIndices.map((i) => trainY[i])) : ss.mean(trainY);
    const rightVal = rightIndices.length > 0 ? ss.mean(rightIndices.map((i) => trainY[i])) : ss.mean(trainY);

    trees.push({ featureIdx, threshold, leftVal, rightVal });
  }

  const predictions = testX.map((row) => {
    const preds = trees.map((tree) => row[tree.featureIdx] <= tree.threshold ? tree.leftVal : tree.rightVal);
    return Math.max(0, Math.min(5, ss.mean(preds)));
  });

  const featureCounts = new Array(p).fill(0);
  trees.forEach((tree) => featureCounts[tree.featureIdx]++);
  const total = featureCounts.reduce((a, b) => a + b, 0);
  const featureImportance = featureCounts.map((c) => c / total);

  return { predictions, featureImportance };
}

function decisionTree(trainX: number[][], trainY: number[], testX: number[][], maxDepth: number = 5): { predictions: number[]; featureImportance: number[] } {
  const p = trainX[0].length;
  const featureUsage = new Array(p).fill(0);

  interface Node {
    featureIdx?: number;
    threshold?: number;
    left?: Node;
    right?: Node;
    value?: number;
  }

  function buildTree(indices: number[], depth: number): Node {
    // Handle empty or very small arrays
    if (indices.length === 0) {
      return { value: ss.mean(trainY) };
    }
    
    if (depth >= maxDepth || indices.length < 10) {
      const vals = indices.map((i) => trainY[i]);
      return { value: vals.length > 0 ? ss.mean(vals) : ss.mean(trainY) };
    }

    let bestFeature = 0, bestThreshold = 0, bestScore = Infinity;
    let foundValidSplit = false;

    for (let f = 0; f < p; f++) {
      const vals = indices.map((i) => trainX[i][f]);
      if (vals.length === 0) continue;
      
      const threshold = ss.median(vals);
      const leftIdx = indices.filter((i) => trainX[i][f] <= threshold);
      const rightIdx = indices.filter((i) => trainX[i][f] > threshold);

      if (leftIdx.length === 0 || rightIdx.length === 0) continue;

      const leftMean = ss.mean(leftIdx.map((i) => trainY[i]));
      const rightMean = ss.mean(rightIdx.map((i) => trainY[i]));

      let mse = 0;
      leftIdx.forEach((i) => mse += (trainY[i] - leftMean) ** 2);
      rightIdx.forEach((i) => mse += (trainY[i] - rightMean) ** 2);

      if (mse < bestScore) {
        bestScore = mse;
        bestFeature = f;
        bestThreshold = threshold;
        foundValidSplit = true;
      }
    }

    // If no valid split found, return leaf node
    if (!foundValidSplit) {
      const vals = indices.map((i) => trainY[i]);
      return { value: vals.length > 0 ? ss.mean(vals) : ss.mean(trainY) };
    }

    featureUsage[bestFeature]++;

    const leftIdx = indices.filter((i) => trainX[i][bestFeature] <= bestThreshold);
    const rightIdx = indices.filter((i) => trainX[i][bestFeature] > bestThreshold);

    // Double-check before recursing
    if (leftIdx.length === 0 || rightIdx.length === 0) {
      const vals = indices.map((i) => trainY[i]);
      return { value: vals.length > 0 ? ss.mean(vals) : ss.mean(trainY) };
    }

    return {
      featureIdx: bestFeature,
      threshold: bestThreshold,
      left: buildTree(leftIdx, depth + 1),
      right: buildTree(rightIdx, depth + 1),
    };
  }

  const tree = buildTree(Array.from({ length: trainX.length }, (_, i) => i), 0);

  function predict(node: Node, row: number[]): number {
    if (node.value !== undefined) return node.value;
    if (row[node.featureIdx!] <= node.threshold!) {
      return predict(node.left!, row);
    }
    return predict(node.right!, row);
  }

  const predictions = testX.map((row) => Math.max(0, Math.min(5, predict(tree, row))));

  const totalUsage = featureUsage.reduce((a, b) => a + b, 0);
  const featureImportance = featureUsage.map((u) => totalUsage > 0 ? u / totalUsage : 1 / p);

  return { predictions, featureImportance };
}

export function trainModels(data: CleanedRestaurantData[]): MLModelResult[] {
  const { features, target, featureNames } = prepareTrainingData(data);

  if (features.length < 50) return [];

  const { trainX, testX, trainY, testY } = trainTestSplit(features, target, 0.2);
  const results: MLModelResult[] = [];

  // Linear Regression
  try {
    const { predictions: lrPreds, coefficients } = linearRegression(trainX, trainY, testX);
    const lrMetrics = calculateMetrics(testY, lrPreds);
    const importance = coefficients.map((c) => Math.abs(c));
    const totalImportance = importance.reduce((a, b) => a + b, 0);
    results.push({
      modelName: "Linear Regression",
      r2Score: lrMetrics.r2,
      mae: lrMetrics.mae,
      mse: lrMetrics.mse,
      rmse: lrMetrics.rmse,
      featureImportance: featureNames.map((f, i) => ({
        feature: f.replace(/_/g, " "),
        importance: totalImportance > 0 ? importance[i] / totalImportance : 1 / featureNames.length,
      })),
      predictions: lrPreds,
      actual: testY,
    });
  } catch (e) {
    console.error("Linear Regression failed:", e);
  }

  // Decision Tree
  try {
    const { predictions: dtPreds, featureImportance: dtImportance } = decisionTree(trainX, trainY, testX);
    const dtMetrics = calculateMetrics(testY, dtPreds);
    results.push({
      modelName: "Decision Tree",
      r2Score: dtMetrics.r2,
      mae: dtMetrics.mae,
      mse: dtMetrics.mse,
      rmse: dtMetrics.rmse,
      featureImportance: featureNames.map((f, i) => ({
        feature: f.replace(/_/g, " "),
        importance: dtImportance[i],
      })),
      predictions: dtPreds,
      actual: testY,
    });
  } catch (e) {
    console.error("Decision Tree failed:", e);
  }

  // Random Forest
  try {
    const { predictions: rfPreds, featureImportance: rfImportance } = randomForest(trainX, trainY, testX);
    const rfMetrics = calculateMetrics(testY, rfPreds);
    results.push({
      modelName: "Random Forest",
      r2Score: rfMetrics.r2,
      mae: rfMetrics.mae,
      mse: rfMetrics.mse,
      rmse: rfMetrics.rmse,
      featureImportance: featureNames.map((f, i) => ({
        feature: f.replace(/_/g, " "),
        importance: rfImportance[i],
      })),
      predictions: rfPreds,
      actual: testY,
    });
  } catch (e) {
    console.error("Random Forest failed:", e);
  }

  return results;
}

export function exportModelAsJSON(model: MLModelResult): string {
  return JSON.stringify(model, null, 2);
}
