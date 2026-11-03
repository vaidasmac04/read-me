import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { parse } from 'csv-parse/sync'

const inputPath = fileURLToPath(new URL('../data/activities.csv', import.meta.url))
const runsPath = fileURLToPath(new URL('../../public/runs.json', import.meta.url))

const csv = await readFile(inputPath, 'utf8')
const [headers, ...rows] = parse(csv, { bom: true, skip_empty_lines: true })
const columnIndexes = {
  activityDate: headers.indexOf('Activity Date'),
  activityType: headers.indexOf('Activity Type'),
  elapsedTime: headers.indexOf('Elapsed Time'),
  movingTime: headers.indexOf('Moving Time'),
  distance: headers.indexOf('Distance'),
}

if (Object.values(columnIndexes).some((index) => index < 0)) {
  throw new Error('Activities CSV is missing a required column')
}

function toIsoDate(activityDate) {
  const match = /^([A-Za-z]{3}) (\d{1,2}), (\d{4}),/.exec(activityDate)
  const month = match && ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].indexOf(match[1])

  if (!match || month < 0) {
    throw new Error(`Invalid activity date: ${activityDate}`)
  }

  return `${match[3]}-${String(month + 1).padStart(2, '0')}-${match[2].padStart(2, '0')}`
}

const activitiesByDateAndDistance = new Map()

for (const [index, row] of rows.entries()) {
  if (row[columnIndexes.activityType] !== 'Run') continue

  const activityDate = row[columnIndexes.activityDate]
  const distanceKm = Number(row[columnIndexes.distance])
  const elapsedTime = Number(row[columnIndexes.elapsedTime])
  const movingTime = Number(row[columnIndexes.movingTime])

  if (
    !activityDate ||
    !Number.isFinite(distanceKm) ||
    !Number.isFinite(elapsedTime) ||
    !Number.isFinite(movingTime)
  ) {
    throw new Error(`Invalid run data on CSV row ${index + 2}`)
  }

  const date = toIsoDate(activityDate)
  const key = `${date}:${distanceKm}`
  const activities = activitiesByDateAndDistance.get(key) ?? []
  activities.push({ elapsedTime, movingTime })
  activitiesByDateAndDistance.set(key, activities)
}

const runs = JSON.parse(await readFile(runsPath, 'utf8'))

if (!Array.isArray(runs)) {
  throw new Error('Runs data must be a JSON array')
}

let updatedTrainingRuns = 0

for (const run of runs) {
  if (run.type !== 'training') continue

  const key = `${run.date}:${run.distanceKm}`
  const activities = activitiesByDateAndDistance.get(key)
  const activityIndex = activities?.findIndex((activity) => activity.elapsedTime === run.durationSeconds) ?? -1
  const matchedIndex = activityIndex >= 0
    ? activityIndex
    : activities?.findIndex((activity) => Math.round(activity.movingTime) === run.durationSeconds) ?? -1

  if (!activities || matchedIndex < 0) {
    throw new Error(`Could not match training run ${run.date} (${run.distanceKm} km) to the CSV`)
  }

  const [activity] = activities.splice(matchedIndex, 1)
  run.durationSeconds = Math.round(activity.movingTime)
  updatedTrainingRuns += 1
}

await writeFile(runsPath, `${JSON.stringify(runs, null, 2)}\n`)
console.log(`Updated ${updatedTrainingRuns} training run durations from Moving Time in ${runsPath}`)