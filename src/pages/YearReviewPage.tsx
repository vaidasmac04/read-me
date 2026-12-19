import type { ReactNode } from 'react'
import type { Hike } from '../data/hikesService'
import type { Run } from '../data/runsService'
import type { Trip } from '../data/tripsService'
import type { AsyncData } from '../hooks/useAsyncData'
import { CollectionCardLimit } from '../components/CollectionCardLimit'
import { CollectionSection } from '../components/CollectionSection'
import { CollectionStatistics } from '../components/CollectionStatistics'
import { HikeCards } from '../components/HikeCards'
import { PlacesVisited } from '../components/PlacesVisited'
import { RunCards } from '../components/RunCards'
import { TripCards } from '../components/TripCards'
import { sortHikesByDate, sortRunsByDate, sortTripsByDate } from '../utils/collectionSorting'
import { formatDate, formatKilometers, getDateRangeDurationDays } from '../utils/dateFormatting'
import { getHikeStatistics, getRunBestResults, getRunStatistics, getTripStatistics } from '../utils/collectionStatistics'
import { getAvailableReviewYears, getYearReviewData } from '../utils/yearReview'

interface YearReviewPageProps {
  year: number
  hikesResource: AsyncData<Hike[]>
  runsResource: AsyncData<Run[]>
  tripsResource: AsyncData<Trip[]>
}

function YearReviewSection({
  kicker,
  title,
  children,
}: {
  kicker: string
  title: string
  children: ReactNode
}) {
  return (
    <section className="content-section year-review-section">
      <div className="section-heading">
        <p className="section-kicker">{kicker}</p>
        <h2>{title}</h2>
      </div>
      {children}
    </section>
  )
}

export function YearReviewPage({ year, hikesResource, runsResource, tripsResource }: YearReviewPageProps) {
  const resources = [hikesResource, runsResource, tripsResource]
  const isLoading = resources.some((resource) => resource.isLoading)
  const hasError = resources.some((resource) => resource.hasError)
  const availableYears = getAvailableReviewYears(tripsResource.data, hikesResource.data, runsResource.data)
  const review = getYearReviewData(year, tripsResource.data, hikesResource.data, runsResource.data)
  const yearRuns = sortRunsByDate(review.runs)
  const trainingRuns = yearRuns.filter((run) => run.type === 'training')
  const raceRuns = yearRuns.filter((run) => run.type === 'race')
  const longestHike = review.hikes.reduce<(typeof review.hikes)[number] | null>(
    (longest, hike) => !longest || hike.distanceKm > longest.distanceKm ? hike : longest,
    null,
  )
  const longestRun = review.runs.reduce<(typeof review.runs)[number] | null>(
    (longest, run) => !longest || run.distanceKm > longest.distanceKm ? run : longest,
    null,
  )
  const longestTrip = review.trips.reduce<{
    trip: (typeof review.trips)[number]
    durationDays: number
  } | null>((longest, trip) => {
    const durationDays = getDateRangeDurationDays(trip.fromDate, trip.toDate)
    if (durationDays === null || (longest && durationDays <= longest.durationDays)) return longest
    return { trip, durationDays }
  }, null)
  const highlights = [
    {
      label: 'Longest hike',
      value: longestHike ? `${formatKilometers(longestHike.distanceKm)} km` : '—',
      detail: longestHike
        ? `${longestHike.title} · ${longestHike.city}, ${longestHike.country}`
        : `No hikes recorded in ${year}`,
    },
    {
      label: 'Longest run',
      value: longestRun ? `${formatKilometers(longestRun.distanceKm)} km` : '—',
      detail: longestRun
        ? `${longestRun.name ?? longestRun.distanceName ?? 'Run'} · ${formatDate(longestRun.date)}`
        : `No runs recorded in ${year}`,
    },
    {
      label: 'Longest trip',
      value: longestTrip ? `${longestTrip.durationDays} days` : '—',
      detail: longestTrip
        ? `${longestTrip.trip.country.join(' · ')}${longestTrip.trip.title ? ` · ${longestTrip.trip.title}` : ''}`
        : `No dated trips recorded in ${year}`,
    },
  ]

  return (
    <main className="page-shell archive-page year-review-page">
      <header className="archive-header">
        <a className="back-home-link" href="#/">Back home <span aria-hidden="true">↗</span></a>
        <p className="section-kicker">Year in review</p>
        <h1>{year}</h1>
      </header>

      {isLoading && <p className="resource-message" role="status">Loading year review...</p>}
      {hasError && <p className="resource-message" role="alert">Year review data could not be loaded.</p>}
      {!isLoading && !hasError && !availableYears.includes(year) && (
        <p className="resource-message">No year review is available for {year}.</p>
      )}
      {!isLoading && !hasError && availableYears.includes(year) && (
        <>
          <nav className="year-review-links year-review-navigation" aria-label="Available year reviews">
            {availableYears.map((availableYear) => (
              <a
                aria-current={availableYear === year ? 'page' : undefined}
                className="year-review-link"
                href={`#/years/${availableYear}`}
                key={availableYear}
              >
                <span>{availableYear}</span>
                <span aria-hidden="true">↗</span>
              </a>
            ))}
          </nav>

          <section className="year-review-glance" aria-labelledby="year-review-glance-title">
            <header className="year-review-glance-header">
              <p className="year-review-glance-kicker">{year} · THE HIGHLIGHTS</p>
              <h2 id="year-review-glance-title">At a glance</h2>
            </header>
            <dl className="year-review-metrics">
              {[
                { label: 'Trips', value: review.trips.length },
                { label: 'Countries', value: review.countries.length },
                { label: 'Cities', value: review.cities.length },
                { label: 'Hiking distance', value: `${formatKilometers(review.hikingDistanceKm)} km` },
                { label: 'Running distance', value: `${formatKilometers(review.runningDistanceKm)} km` },
              ].map((statistic) => (
                <div key={statistic.label}>
                  <dt>{statistic.label}</dt>
                  <dd>{statistic.value}</dd>
                </div>
              ))}
            </dl>
            <div className="year-review-highlights">
              <div className="year-review-highlight-grid">
                {highlights.map((highlight) => (
                  <article className="year-review-highlight" key={highlight.label}>
                    <p>{highlight.label}</p>
                    <strong>{highlight.value}</strong>
                    <span className="year-review-highlight-detail">{highlight.detail}</span>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {review.trips.length > 0 && (
            <YearReviewSection kicker="Travel" title="Trips">
              <CollectionStatistics
                label="Trip overview"
                heading="Overview"
                statistics={getTripStatistics(review.trips)}
              />
              <PlacesVisited trips={review.trips} selectedCountry={null} embedded />
              <CollectionCardLimit items={sortTripsByDate(review.trips)} label="Year review trips">
                {(visibleTrips) => (
                  <div className="collection-vertical-scroll" role="region" aria-label="Trip cards" tabIndex={0}>
                    <TripCards trips={visibleTrips} />
                  </div>
                )}
              </CollectionCardLimit>
            </YearReviewSection>
          )}
          {review.hikes.length > 0 && (
            <YearReviewSection kicker="Outdoors" title="Hikes">
              <CollectionStatistics
                label="Hike overview"
                heading="Overview"
                statistics={getHikeStatistics(review.hikes)}
              />
              <CollectionCardLimit items={sortHikesByDate(review.hikes)} label="Year review hikes">
                {(visibleHikes) => (
                  <div className="collection-vertical-scroll" role="region" aria-label="Hike cards" tabIndex={0}>
                    <HikeCards hikes={visibleHikes} />
                  </div>
                )}
              </CollectionCardLimit>
            </YearReviewSection>
          )}
          {review.runs.length > 0 && (
            <YearReviewSection kicker="Running" title="Runs">
              <div className="run-subsections">
                <CollectionSection
                  title="Training"
                  resource={runsResource}
                  items={trainingRuns}
                  emptyMessage="No training runs to show for this year."
                  beforeContent={<CollectionStatistics
                    label="Training overview"
                    heading="Training overview"
                    statistics={getRunStatistics(trainingRuns, 'training runs')}
                  />}
                >
                  {(entries) => (
                    <CollectionCardLimit items={entries} label="Year review training runs">
                      {(visibleEntries) => (
                        <div className="collection-vertical-scroll" role="region" aria-label="Training runs" tabIndex={0}>
                          <RunCards runs={visibleEntries} />
                        </div>
                      )}
                    </CollectionCardLimit>
                  )}
                </CollectionSection>
                <CollectionSection
                  title="Races"
                  resource={runsResource}
                  items={raceRuns}
                  emptyMessage="No races to show for this year."
                  beforeContent={<CollectionStatistics
                    label="Race overview"
                    heading="Race overview"
                    statistics={getRunStatistics(raceRuns, 'races')}
                  >
                    <CollectionStatistics
                      label="Race best results"
                      statistics={getRunBestResults(raceRuns)}
                    />
                  </CollectionStatistics>}
                >
                  {(entries) => (
                    <CollectionCardLimit items={entries} label="Year review race runs">
                      {(visibleEntries) => (
                        <div className="collection-vertical-scroll" role="region" aria-label="Race runs" tabIndex={0}>
                          <RunCards runs={visibleEntries} />
                        </div>
                      )}
                    </CollectionCardLimit>
                  )}
                </CollectionSection>
              </div>
            </YearReviewSection>
          )}
        </>
      )}
    </main>
  )
}