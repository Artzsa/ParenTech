/**
 * WHO Growth Calculator
 * Simplified Z-score based approach using WHO reference data.
 * For production use, integrate full WHO LMS tables.
 */

export type GrowthStatus =
  | 'normal'
  | 'underweight'
  | 'severely_underweight'
  | 'stunting'
  | 'severe_stunting'
  | 'overweight'
  | 'obese'
  | 'wasting'

export interface GrowthResult {
  zScoreBBU: number
  zScoreTBU: number
  zScoreBBTB: number
  statusBBU: GrowthStatus
  statusTBU: GrowthStatus
  statusBBTB: GrowthStatus
  overallStatus: GrowthStatus
  statusLabel: string
  statusColor: string
  recommendation: string
}

// WHO reference medians (simplified) - Weight for Age (Male/Female)
// Source: WHO Child Growth Standards
const WHO_WEIGHT_MEDIAN_MALE: Record<number, number> = {
  0: 3.3, 1: 4.5, 2: 5.6, 3: 6.4, 4: 7.0, 5: 7.5, 6: 7.9,
  7: 8.3, 8: 8.6, 9: 8.9, 10: 9.2, 11: 9.4, 12: 9.6, 13: 9.9,
  14: 10.1, 15: 10.3, 16: 10.5, 17: 10.7, 18: 10.9, 19: 11.1,
  20: 11.3, 21: 11.5, 22: 11.8, 23: 12.0, 24: 12.2, 25: 12.4,
  26: 12.6, 27: 12.9, 28: 13.1, 29: 13.3, 30: 13.5, 31: 13.7,
  32: 13.9, 33: 14.1, 34: 14.3, 35: 14.5, 36: 14.7, 42: 15.9,
  48: 17.2, 54: 18.5, 60: 20.0
}

const WHO_WEIGHT_MEDIAN_FEMALE: Record<number, number> = {
  0: 3.2, 1: 4.2, 2: 5.1, 3: 5.8, 4: 6.4, 5: 6.9, 6: 7.3,
  7: 7.6, 8: 7.9, 9: 8.2, 10: 8.5, 11: 8.7, 12: 8.9, 13: 9.2,
  14: 9.4, 15: 9.6, 16: 9.8, 17: 10.0, 18: 10.2, 19: 10.4,
  20: 10.6, 21: 10.9, 22: 11.1, 23: 11.3, 24: 11.5, 25: 11.7,
  26: 12.0, 27: 12.2, 28: 12.4, 29: 12.6, 30: 12.8, 31: 13.1,
  32: 13.3, 33: 13.5, 36: 14.3, 42: 15.5, 48: 16.8, 54: 18.2, 60: 19.7
}

// WHO Height for Age medians (simplified)
const WHO_HEIGHT_MEDIAN_MALE: Record<number, number> = {
  0: 49.9, 3: 61.4, 6: 67.6, 9: 72.0, 12: 75.7, 15: 79.1, 18: 82.3,
  21: 85.1, 24: 87.8, 27: 90.3, 30: 92.7, 33: 95.0, 36: 96.1,
  42: 100.0, 48: 103.3, 54: 106.4, 60: 110.0
}

const WHO_HEIGHT_MEDIAN_FEMALE: Record<number, number> = {
  0: 49.1, 3: 59.8, 6: 65.7, 9: 70.1, 12: 74.0, 15: 77.5, 18: 80.7,
  21: 83.7, 24: 86.4, 27: 89.0, 30: 91.4, 33: 93.8, 36: 95.1,
  42: 99.0, 48: 102.7, 54: 106.0, 60: 109.4
}

function interpolate(table: Record<number, number>, month: number): number {
  const keys = Object.keys(table).map(Number).sort((a, b) => a - b)
  const lower = keys.filter(k => k <= month).pop()
  const upper = keys.find(k => k > month)

  if (lower === undefined) return table[keys[0]]
  if (upper === undefined) return table[keys[keys.length - 1]]
  if (lower === upper) return table[lower]

  const ratio = (month - lower) / (upper - lower)
  return table[lower] + ratio * (table[upper] - table[lower])
}

function calculateZScore(actual: number, median: number, sd: number): number {
  return (actual - median) / sd
}

export function calculateGrowth(
  ageMonths: number,
  weight: number,
  height: number,
  gender: 'male' | 'female'
): GrowthResult {
  const isMale = gender === 'male'

  const weightMedian = interpolate(
    isMale ? WHO_WEIGHT_MEDIAN_MALE : WHO_WEIGHT_MEDIAN_FEMALE,
    ageMonths
  )
  const heightMedian = interpolate(
    isMale ? WHO_HEIGHT_MEDIAN_MALE : WHO_HEIGHT_MEDIAN_FEMALE,
    ageMonths
  )

  // Approximate SD as 10% of median (simplified)
  const weightSD = weightMedian * 0.12
  const heightSD = heightMedian * 0.05

  const zScoreBBU = calculateZScore(weight, weightMedian, weightSD)
  const zScoreTBU = calculateZScore(height, heightMedian, heightSD)
  // BB/TB z-score simplified
  const expectedWeightForHeight = weightMedian * (height / heightMedian)
  const zScoreBBTB = calculateZScore(weight, expectedWeightForHeight, weightSD)

  const statusBBU = getWeightStatus(zScoreBBU)
  const statusTBU = getHeightStatus(zScoreTBU)
  const statusBBTB = getWeightHeightStatus(zScoreBBTB)

  const overallStatus = determineOverall(statusBBU, statusTBU, statusBBTB)

  return {
    zScoreBBU: parseFloat(zScoreBBU.toFixed(2)),
    zScoreTBU: parseFloat(zScoreTBU.toFixed(2)),
    zScoreBBTB: parseFloat(zScoreBBTB.toFixed(2)),
    statusBBU,
    statusTBU,
    statusBBTB,
    overallStatus,
    ...getStatusDisplay(overallStatus),
  }
}

function getWeightStatus(z: number): GrowthStatus {
  if (z < -3) return 'severely_underweight'
  if (z < -2) return 'underweight'
  if (z > 2) return 'overweight'
  return 'normal'
}

function getHeightStatus(z: number): GrowthStatus {
  if (z < -3) return 'severe_stunting'
  if (z < -2) return 'stunting'
  return 'normal'
}

function getWeightHeightStatus(z: number): GrowthStatus {
  if (z < -3) return 'wasting' // Sebenarnya severely wasted
  if (z < -2) return 'wasting'
  if (z > 3) return 'obese'
  if (z > 2) return 'overweight'
  return 'normal'
}

function determineOverall(bbu: GrowthStatus, tbu: GrowthStatus, bbtb: GrowthStatus): GrowthStatus {
  if (bbu === 'severely_underweight' || tbu === 'severe_stunting' || bbtb === 'wasting') {
    return bbu === 'severely_underweight' ? 'severely_underweight' :
      tbu === 'severe_stunting' ? 'severe_stunting' : 'wasting'
  }
  if (tbu === 'stunting') return 'stunting'
  if (bbu === 'underweight') return 'underweight'
  if (bbtb === 'obese') return 'obese'
  if (bbu === 'overweight' || bbtb === 'overweight') return 'overweight'
  return 'normal'
}

export function getStatusDisplay(status: GrowthStatus): { statusLabel: string; statusColor: string; recommendation: string } {
  const map: Record<GrowthStatus, { statusLabel: string; statusColor: string; recommendation: string }> = {
    normal: {
      statusLabel: '✅ Normal',
      statusColor: '#10b981',
      recommendation: 'Pertumbuhan sesuai standar WHO. Pertahankan pola makan dan aktivitas fisik yang baik, Bang!',
    },
    underweight: {
      statusLabel: '⚠️ Berat Badan Kurang',
      statusColor: '#f59e0b',
      recommendation: 'Berat badan sedikit di bawah standar. Coba tambah frekuensi makan dengan makanan bergizi. Konsultasi ke dokter untuk evaluasi lebih lanjut.',
    },
    severely_underweight: {
      statusLabel: '🔴 Sangat Kekurangan BB',
      statusColor: '#ef4444',
      recommendation: 'Butuh perhatian segera! Segera konsultasikan ke dokter spesialis anak untuk penanganan nutrisi yang tepat.',
    },
    stunting: {
      statusLabel: '⚠️ Stunting (Pendek)',
      statusColor: '#f59e0b',
      recommendation: 'Tinggi di bawah standar usia. Stunting biasanya karena kekurangan gizi kronis. Konsultasi ke dokter dan pastikan asupan protein serta mikro-nutrien cukup.',
    },
    severe_stunting: {
      statusLabel: '🔴 Stunting Berat',
      statusColor: '#ef4444',
      recommendation: 'Ini kondisi serius, Bang. Segera ke dokter spesialis anak atau puskesmas terdekat untuk penanganan intensif.',
    },
    overweight: {
      statusLabel: '⚠️ Berat Badan Lebih',
      statusColor: '#f59e0b',
      recommendation: 'Berat badan di atas standar. Perhatikan porsi makan dan perbanyak aktivitas fisik. Konsultasi ke dokter untuk evaluasi.',
    },
    obese: {
      statusLabel: '🔴 Obesitas',
      statusColor: '#ef4444',
      recommendation: 'Butuh perhatian medis. Konsultasi ke dokter untuk program diet dan aktivitas yang tepat untuk anak.',
    },
    wasting: {
      statusLabel: '🔴 Wasting (Kurus)',
      statusColor: '#ef4444',
      recommendation: 'Berat terlalu rendah untuk tingginya. Ini tanda malnutrisi akut. Segera konsultasi ke dokter!',
    },
  }
  return map[status]
}

export function getAgeInMonths(birthdate: Date): number {
  const now = new Date()
  const diffMs = now.getTime() - new Date(birthdate).getTime()
  const diffDays = diffMs / (1000 * 60 * 60 * 24)
  return Math.floor(diffDays / 30.44)
}

export function formatAge(ageMonths: number): string {
  if (ageMonths < 12) return `${ageMonths} bulan`
  const years = Math.floor(ageMonths / 12)
  const months = ageMonths % 12
  if (months === 0) return `${years} tahun`
  return `${years} tahun ${months} bulan`
}
