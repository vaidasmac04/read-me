import type { Hike } from '../data/hikesService'
import type { Run } from '../data/runsService'
import type { Trip } from '../data/tripsService'
import { formatDuration, formatKilometers } from './dateFormatting'

export interface CollectionStatistic {
  label: string
  value: string | number
}

export interface RunYearBreakdown {
  year: number
  runCount: number
  totalDistanceKm: number
  totalDurationSeconds: number
}

export interface RunPeriodBreakdown {
  period: string
  runCount: number
  totalDistanceKm: number
  totalDurationSeconds: number
  sortYear: number
  sortPeriod: number
}

export function getTripStatistics(trips: Trip[]): CollectionStatistic[] {
  const countryCount = new Set(
    trips.flatMap((trip) => trip.country.map((country) => country.trim().toLocaleLowerCase())),
  ).size
  const cityCount = new Set(
    trips.flatMap((trip) => trip.cities.map((city) => city.name.trim().toLocaleLowerCase())),
  ).size

  return [
    { label: 'Total trips', value: trips.length },
    { label: 'Countries visited', value: countryCount },
    { label: 'Cities visited', value: cityCount },
  ]
}

export function getHikeStatistics(hikes: Hike[]): CollectionStatistic[] {
  const totalDistanceKm = hikes.reduce((total, hike) => total + hike.distanceKm, 0)

  return [
    { label: 'Total hikes', value: hikes.length },
    { label: 'Total distance', value: `${formatKilometers(totalDistanceKm)} km` },
  ]
}

export function getLongestHikeStatistics(hikes: Hike[]): CollectionStatistic[] {
  const longestHike = hikes.reduce<Hike | null>(
    (longest, hike) => !longest || hike.distanceKm > longest.distanceKm ? hike : longest,
    null,
  )

  return [{
    label: 'Longest hike',
    value: longestHike
      ? `${formatKilometers(longestHike.distanceKm)} km`
      : '—',
  }]
}

export function getRunStatistics(runs: Run[], runLabel = 'runs'): CollectionStatistic[] {
  const totalDistanceKm = runs.reduce((total, run) => total + run.distanceKm, 0)

  return [
    { label: `Total ${runLabel}`, value: runs.length },
    { label: 'Total distance', value: `${formatKilometers(totalDistanceKm)} km` },
  ]
}

export function getRunDistanceIntervalCounts(runs: Run[]): CollectionStatistic[] {
  const upperBounds = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50]

  return upperBounds.map((upperBound, index) => {
    const lowerBound = index === 0 ? 1 : upperBounds[index - 1]
    const isLastInterval = index === upperBounds.length - 1
    const runCount = runs.filter((run) =>
      run.distanceKm >= lowerBound && (isLastInterval
        ? run.distanceKm <= upperBound
        : run.distanceKm < upperBound),
    ).length

    return {
      label: `${lowerBound} km - ${upperBound} km`,
      value: runCount,
    }
  })
}

export function getRunYearBreakdown(runs: Run[]): RunYearBreakdown[] {
  const statisticsByYear = new Map<number, RunYearBreakdown>()

  for (const run of runs) {
    const year = Number(run.date.slice(0, 4))
    const statistics = statisticsByYear.get(year) ?? {
      year,
      runCount: 0,
      totalDistanceKm: 0,
      totalDurationSeconds: 0,
    }
    statistics.runCount += 1
    statistics.totalDistanceKm += run.distanceKm
    statistics.totalDurationSeconds += run.durationSeconds
    statisticsByYear.set(year, statistics)
  }

  return [...statisticsByYear.values()].sort((first, second) => second.year - first.year)
}

export function getRunMonthBreakdown(runs: Run[]): RunPeriodBreakdown[] {
  const statisticsByMonth = new Map<number, RunPeriodBreakdown>()

  for (const run of runs) {
    const month = Number(run.date.slice(5, 7))
    const monthLabel = new Intl.DateTimeFormat('en-GB', {
      month: 'long',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(2000, month - 1, 1)))
    const statistics = statisticsByMonth.get(month) ?? {
      period: monthLabel,
      runCount: 0,
      totalDistanceKm: 0,
      totalDurationSeconds: 0,
      sortYear: 0,
      sortPeriod: month,
    }
    statistics.runCount += 1
    statistics.totalDistanceKm += run.distanceKm
    statistics.totalDurationSeconds += run.durationSeconds
    statisticsByMonth.set(month, statistics)
  }

  return [...statisticsByMonth.values()].sort((first, second) => first.sortPeriod - second.sortPeriod)
}

export function getRunMonthBreakdownByYear(runs: Run[]): RunPeriodBreakdown[] {
  const statisticsByMonth = new Map<string, RunPeriodBreakdown>()

  for (const run of runs) {
    const year = Number(run.date.slice(0, 4))
    const month = Number(run.date.slice(5, 7))
    const monthKey = `${year}-${String(month).padStart(2, '0')}`
    const monthLabel = new Intl.DateTimeFormat('en-GB', {
      month: 'long',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(year, month - 1, 1)))
    const statistics = statisticsByMonth.get(monthKey) ?? {
      period: `${monthLabel} ${year}`,
      runCount: 0,
      totalDistanceKm: 0,
      totalDurationSeconds: 0,
      sortYear: year,
      sortPeriod: month,
    }
    statistics.runCount += 1
    statistics.totalDistanceKm += run.distanceKm
    statistics.totalDurationSeconds += run.durationSeconds
    statisticsByMonth.set(monthKey, statistics)
  }

  return [...statisticsByMonth.values()].sort((first, second) =>
    second.sortYear - first.sortYear || second.sortPeriod - first.sortPeriod,
  )
}

export function getRunSeasonBreakdown(runs: Run[]): RunPeriodBreakdown[] {
  const seasonsByMonth = ['Winter', 'Winter', 'Spring', 'Spring', 'Spring', 'Summer', 'Summer', 'Summer', 'Autumn', 'Autumn', 'Autumn', 'Winter']
  const seasonOrder = new Map([['Winter', 1], ['Spring', 2], ['Summer', 3], ['Autumn', 4]])
  const statisticsBySeason = new Map<string, RunPeriodBreakdown>()

  for (const run of runs) {
    const month = Number(run.date.slice(5, 7))
    const season = seasonsByMonth[month - 1]
    const statistics = statisticsBySeason.get(season) ?? {
      period: season,
      runCount: 0,
      totalDistanceKm: 0,
      totalDurationSeconds: 0,
      sortYear: 0,
      sortPeriod: seasonOrder.get(season) ?? 0,
    }
    statistics.runCount += 1
    statistics.totalDistanceKm += run.distanceKm
    statistics.totalDurationSeconds += run.durationSeconds
    statisticsBySeason.set(season, statistics)
  }

  return [...statisticsBySeason.values()].sort((first, second) => first.sortPeriod - second.sortPeriod)
}

export function getRunSeasonBreakdownByYear(runs: Run[]): RunPeriodBreakdown[] {
  const seasonsByMonth = ['Winter', 'Winter', 'Spring', 'Spring', 'Spring', 'Summer', 'Summer', 'Summer', 'Autumn', 'Autumn', 'Autumn', 'Winter']
  const seasonOrder = new Map([['Winter', 4], ['Spring', 1], ['Summer', 2], ['Autumn', 3]])
  const statisticsBySeason = new Map<string, RunPeriodBreakdown>()

  for (const run of runs) {
    const year = Number(run.date.slice(0, 4))
    const month = Number(run.date.slice(5, 7))
    const season = seasonsByMonth[month - 1]
    const seasonStartYear = season === 'Winter' && month !== 12 ? year - 1 : year
    const seasonEndYear = seasonStartYear + 1
    const seasonKey = `${seasonStartYear}-${season}`
    const seasonLabel = season === 'Winter'
      ? `Winter ${seasonStartYear}/${String(seasonEndYear).slice(-2)}`
      : `${season} ${year}`
    const statistics = statisticsBySeason.get(seasonKey) ?? {
      period: seasonLabel,
      runCount: 0,
      totalDistanceKm: 0,
      totalDurationSeconds: 0,
      sortYear: seasonStartYear,
      sortPeriod: seasonOrder.get(season) ?? 0,
    }
    statistics.runCount += 1
    statistics.totalDistanceKm += run.distanceKm
    statistics.totalDurationSeconds += run.durationSeconds
    statisticsBySeason.set(seasonKey, statistics)
  }

  return [...statisticsBySeason.values()].sort((first, second) =>
    second.sortYear - first.sortYear || second.sortPeriod - first.sortPeriod,
  )
}

export function getRunDistanceCounts(runs: Run[]): CollectionStatistic[] {
  const countRuns = (matches: (run: Run) => boolean) => runs.filter(matches).length

  return [
    { label: '5 km runs', value: countRuns((run) => run.distanceKm === 5) },
    { label: '10 km runs', value: countRuns((run) => run.distanceKm === 10) },
    { label: 'Half marathons', value: countRuns((run) => run.distanceName === 'Half Marathon' || run.distanceKm === 21.0975) },
    { label: 'Marathons', value: countRuns((run) => run.distanceName === 'Marathon' || run.distanceKm === 42.195) },
  ]
}

export function getRunBestResults(runs: Run[]): CollectionStatistic[] {
  const raceRuns = runs.filter((run) => run.type === 'race')
  const bestResult = (matches: (run: Run) => boolean): string => {
    const bestRun = raceRuns
      .filter(matches)
      .reduce<Run | null>((best, run) => !best || run.durationSeconds < best.durationSeconds ? run : best, null)

    return bestRun ? formatDuration(bestRun.durationSeconds) : '—'
  }

  return [
    { label: '5 km best', value: bestResult((run) => run.distanceKm === 5) },
    { label: '10 km best', value: bestResult((run) => run.distanceKm === 10) },
    { label: 'Half marathon best', value: bestResult((run) => run.distanceName === 'Half Marathon' || run.distanceKm === 21.0975) },
    { label: 'Marathon best', value: bestResult((run) => run.distanceName === 'Marathon' || run.distanceKm === 42.195) },
  ]
}