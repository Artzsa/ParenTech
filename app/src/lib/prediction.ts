/**
 * Sederhana Linear Regression untuk prediksi pertumbuhan
 */
export function predictGrowth(data: { x: number, y: number }[], predictX: number) {
  if (data.length < 2) return null;

  const n = data.length;
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;

  for (const point of data) {
    sumX += point.x;
    sumY += point.y;
    sumXY += point.x * point.y;
    sumXX += point.x * point.x;
  }

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  return slope * predictX + intercept;
}

/**
 * Menghitung tren pertumbuhan (naik/turun/datar)
 */
export function getGrowthTrend(data: { y: number }[]) {
  if (data.length < 2) return "neutral";
  const last = data[data.length - 1].y;
  const prev = data[data.length - 2].y;
  
  if (last > prev) return "up";
  if (last < prev) return "down";
  return "flat";
}
