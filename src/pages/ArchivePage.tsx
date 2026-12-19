import { useState, type KeyboardEvent, type ReactNode } from 'react'
import type { Hike } from '../data/hikesService'
import type { JobEntry } from '../data/jobsService'
import type { Run } from '../data/runsService'
import type { Trip } from '../data/tripsService'
import type { AsyncData } from '../hooks/useAsyncData'
import { CollectionCardLimit } from '../components/CollectionCardLimit'
import { CollectionSection } from '../components/CollectionSection'
import { CollectionStatistics } from '../components/CollectionStatistics'
import { HikeCards } from '../components/HikeCards'
import { JobCards } from '../components/JobCards'
import { PlacesVisited } from '../components/PlacesVisited'
import { RunCards } from '../components/RunCards'
import { TripCards } from '../components/TripCards'
import { TripsMap } from '../components/TripsMap'
import { sortHikesByDate, sortJobsByDate, sortRunsByDate, sortTripsByDate } from '../utils/collectionSorting'
import { formatDurationWithUnits, formatKilometers } from '../utils/dateFormatting'
import { getHikeStatistics, getLongestHikeStatistics, getRunBestResults, getRunDistanceIntervalCounts, getRunMonthBreakdown, getRunMonthBreakdownByYear, getRunSeasonBreakdown, getRunSeasonBreakdownByYear, getRunStatistics, getRunYearBreakdown, getTripStatistics, type RunPeriodBreakdown } from '../utils/collectionStatistics'

export type ArchiveCollection = 'jobs' | 'runs' | 'trips' | 'hikes'

interface ArchivePageProps {
  collection: ArchiveCollection
  jobsResource: AsyncData<JobEntry[]>
  hikesResource: AsyncData<Hike[]>
  runsResource: AsyncData<Run[]>
  tripsResource: AsyncData<Trip[]>
}

function ArchiveLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="page-shell archive-page">
      <header className="archive-header">
        <a className="back-home-link" href="#/">Back home <span aria-hidden="true">↗</span></a>
        <p className="section-kicker">Archive</p>
        <h1>All {title}</h1>
      </header>
      {children}
    </main>
  )
}

function RunPeriodBreakdownTable({
  rows,
  label,
  scrollable,
}: {
  rows: RunPeriodBreakdown[]
  label: string
  scrollable?: boolean
}) {
  const table = (
    <table className="distance-breakdown-table" aria-label={`${label} run counts, total distance, and total time`}>
      <tbody>
        {rows.map(({ period, runCount, totalDistanceKm, totalDurationSeconds }) => (
          <tr key={period}>
            <th scope="row">{period}</th>
            <td aria-label={`${runCount} runs`}>{runCount} runs</td>
            <td aria-label="Total distance">{formatKilometers(totalDistanceKm)} km</td>
            <td aria-label={`Total time ${formatDurationWithUnits(totalDurationSeconds)}`}>
              {formatDurationWithUnits(totalDurationSeconds)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )

  return (
    <div
      className={scrollable ? 'collection-vertical-scroll run-breakdown-scroll' : 'run-breakdown-scroll'}
      role="region"
      aria-label={`${label} breakdown table`}
      tabIndex={0}
    >
      {table}
    </div>
  )
}

function RunPeriodBreakdownTabs({
  label,
  idPrefix,
  combinedRows,
  yearlyRows,
}: {
  label: string
  idPrefix: string
  combinedRows: RunPeriodBreakdown[]
  yearlyRows: RunPeriodBreakdown[]
}) {
  type View = 'all-years' | 'by-year'
  const [view, setView] = useState<View>('all-years')
  const tabIds = {
    'all-years': `${idPrefix}-all-years-tab`,
    'by-year': `${idPrefix}-by-year-tab`,
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, currentView: View) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return

    event.preventDefault()
    const nextView = currentView === 'all-years' ? 'by-year' : 'all-years'
    setView(nextView)
    document.getElementById(tabIds[nextView])?.focus()
  }

  return (
    <div className="run-period-breakdown-tabs">
      <div className="run-period-breakdown-tab-list" role="tablist" aria-label={`${label} time span`}>
        <button
          id={tabIds['all-years']}
          className="run-period-breakdown-tab"
          type="button"
          role="tab"
          aria-selected={view === 'all-years'}
          aria-controls={`${idPrefix}-panel`}
          tabIndex={view === 'all-years' ? 0 : -1}
          onClick={() => setView('all-years')}
          onKeyDown={(event) => handleTabKeyDown(event, 'all-years')}
        >
          All years
        </button>
        <button
          id={tabIds['by-year']}
          className="run-period-breakdown-tab"
          type="button"
          role="tab"
          aria-selected={view === 'by-year'}
          aria-controls={`${idPrefix}-panel`}
          tabIndex={view === 'by-year' ? 0 : -1}
          onClick={() => setView('by-year')}
          onKeyDown={(event) => handleTabKeyDown(event, 'by-year')}
        >
          By year
        </button>
      </div>
      <div
        id={`${idPrefix}-panel`}
        className="run-period-breakdown-panel"
        role="tabpanel"
        aria-labelledby={tabIds[view]}
        tabIndex={0}
      >
        <RunPeriodBreakdownTable
          rows={view === 'all-years' ? combinedRows : yearlyRows}
          label={label}
          scrollable={view === 'by-year'}
        />
      </div>
    </div>
  )
}

function RunOverviewTabs({ runs }: { runs: Run[] }) {
  type Tab = 'distance' | 'year' | 'month' | 'season'
  const [expandedTab, setExpandedTab] = useState<Tab | null>(null)
  const tabIds = {
    distance: 'run-distance-breakdown-tab',
    year: 'run-year-breakdown-tab',
    month: 'run-month-breakdown-tab',
    season: 'run-season-breakdown-tab',
  }

  return (
    <div className="run-overview-tabs">
      <div className="run-overview-tab-list" role="group" aria-label="Run statistics">
        <button
          id={tabIds.distance}
          className="run-overview-tab"
          type="button"
          aria-expanded={expandedTab === 'distance'}
          aria-controls="run-overview-tab-panel"
          onClick={() => setExpandedTab((currentTab) => currentTab === 'distance' ? null : 'distance')}
        >
          Distance breakdown
        </button>
        <button
          id={tabIds.year}
          className="run-overview-tab"
          type="button"
          aria-expanded={expandedTab === 'year'}
          aria-controls="run-overview-tab-panel"
          onClick={() => setExpandedTab((currentTab) => currentTab === 'year' ? null : 'year')}
        >
          Year breakdown
        </button>
        <button
          id={tabIds.month}
          className="run-overview-tab"
          type="button"
          aria-expanded={expandedTab === 'month'}
          aria-controls="run-overview-tab-panel"
          onClick={() => setExpandedTab((currentTab) => currentTab === 'month' ? null : 'month')}
        >
          Month breakdown
        </button>
        <button
          id={tabIds.season}
          className="run-overview-tab"
          type="button"
          aria-expanded={expandedTab === 'season'}
          aria-controls="run-overview-tab-panel"
          onClick={() => setExpandedTab((currentTab) => currentTab === 'season' ? null : 'season')}
        >
          Season breakdown
        </button>
      </div>
      <div
        id="run-overview-tab-panel"
        className="run-overview-tab-panel"
        role="region"
        aria-label={expandedTab ? `${expandedTab} breakdown` : 'Run breakdown'}
        hidden={expandedTab === null}
      >
        {expandedTab === 'distance' ? (
          <div className="collection-vertical-scroll run-breakdown-scroll" role="region" aria-label="Distance breakdown table" tabIndex={0}>
            <table className="distance-breakdown-table" aria-label="Run counts by distance range">
              <tbody>
                {getRunDistanceIntervalCounts(runs).map((statistic) => (
                  <tr key={statistic.label}>
                    <th scope="row">{statistic.label}</th>
                    <td>{statistic.value} runs</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : expandedTab === 'year' ? (
          <div className="collection-vertical-scroll run-breakdown-scroll" role="region" aria-label="Year breakdown table" tabIndex={0}>
            <table className="distance-breakdown-table" aria-label="Run counts, total distance, and total time by year">
              <tbody>
                {getRunYearBreakdown(runs).map(({ year, runCount, totalDistanceKm, totalDurationSeconds }) => (
                  <tr key={year}>
                    <th scope="row">{year}</th>
                    <td aria-label={`${runCount} runs`}>{runCount} runs</td>
                    <td aria-label="Total distance">{formatKilometers(totalDistanceKm)} km</td>
                    <td aria-label={`Total time ${formatDurationWithUnits(totalDurationSeconds)}`}>
                      {formatDurationWithUnits(totalDurationSeconds)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : expandedTab === 'month' ? (
          <RunPeriodBreakdownTabs
            label="Month"
            idPrefix="run-month-breakdown"
            combinedRows={getRunMonthBreakdown(runs)}
            yearlyRows={getRunMonthBreakdownByYear(runs)}
          />
        ) : expandedTab === 'season' ? (
          <RunPeriodBreakdownTabs
            label="Season"
            idPrefix="run-season-breakdown"
            combinedRows={getRunSeasonBreakdown(runs)}
            yearlyRows={getRunSeasonBreakdownByYear(runs)}
          />
        ) : null}
      </div>
    </div>
  )
}

export function ArchivePage({
  collection,
  jobsResource,
  hikesResource,
  runsResource,
  tripsResource,
}: ArchivePageProps) {
  if (collection === 'jobs') {
    const jobs = sortJobsByDate(jobsResource.data)
    return (
      <ArchiveLayout title="Jobs">
        <CollectionSection title="Jobs" resource={jobsResource} items={jobs} emptyMessage="No jobs to show yet.">
          {(entries) => (
            <CollectionCardLimit items={entries} label="Jobs">
              {(visibleEntries) => <JobCards entries={visibleEntries} />}
            </CollectionCardLimit>
          )}
        </CollectionSection>
      </ArchiveLayout>
    )
  }

  if (collection === 'runs') {
    const runs = sortRunsByDate(runsResource.data)
    return (
      <ArchiveLayout title="Runs">
        <CollectionSection
          title="Runs"
          resource={runsResource}
          items={runs}
          emptyMessage="No runs to show yet."
          beforeContent={!runsResource.isLoading && !runsResource.hasError
            ? <CollectionStatistics
                label="Run overview"
                heading="Overview"
                statistics={getRunStatistics(runs)}
              />
            : null}
        >
          {(entries) => {
            const trainingEntries = entries.filter((run) => run.type === 'training')
            const raceEntries = entries.filter((run) => run.type === 'race')

            return (
              <>
                <RunOverviewTabs runs={entries} />
                <div className="run-subsections">
                  <CollectionSection
                    title="Training"
                    resource={runsResource}
                    items={trainingEntries}
                    emptyMessage="No training runs to show yet."
                    beforeContent={<CollectionStatistics
                      label="Training overview"
                      heading="Training overview"
                      statistics={getRunStatistics(trainingEntries, 'training runs')}
                    />}
                  >
                    {(sectionEntries) => (
                      <CollectionCardLimit items={sectionEntries} label="Training runs">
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
                    items={raceEntries}
                    emptyMessage="No races to show yet."
                    beforeContent={<CollectionStatistics
                      label="Race overview"
                      heading="Race overview"
                      statistics={getRunStatistics(raceEntries, 'races')}
                    >
                      <CollectionStatistics
                        label="Race best results"
                        statistics={getRunBestResults(raceEntries)}
                      />
                    </CollectionStatistics>}
                  >
                    {(sectionEntries) => (
                      <CollectionCardLimit items={sectionEntries} label="Race runs">
                        {(visibleEntries) => (
                          <div className="collection-vertical-scroll" role="region" aria-label="Race runs" tabIndex={0}>
                            <RunCards runs={visibleEntries} />
                          </div>
                        )}
                      </CollectionCardLimit>
                    )}
                  </CollectionSection>
                </div>
              </>
            )
          }}
        </CollectionSection>
      </ArchiveLayout>
    )
  }

  if (collection === 'hikes') {
    const hikes = sortHikesByDate(hikesResource.data)

    return (
      <ArchiveLayout title="Hikes">
        {!hikesResource.isLoading && !hikesResource.hasError && (
          <>
            <CollectionStatistics
              label="Hike overview"
              heading="Overview"
              statistics={getHikeStatistics(hikes)}
            />
            <CollectionStatistics
              label="Hike records"
              heading="Records"
              statistics={getLongestHikeStatistics(hikes)}
            />
          </>
        )}
        <CollectionSection title="Hikes" resource={hikesResource} items={hikes} emptyMessage="No hikes to show yet.">
          {(entries) => (
            <CollectionCardLimit items={entries} label="Hikes">
              {(visibleEntries) => (
                <div className="collection-vertical-scroll" role="region" aria-label="Hike cards" tabIndex={0}>
                  <HikeCards hikes={visibleEntries} />
                </div>
              )}
            </CollectionCardLimit>
          )}
        </CollectionSection>
      </ArchiveLayout>
    )
  }

  return <TripsArchive tripsResource={tripsResource} />
}

function TripsArchive({ tripsResource }: { tripsResource: AsyncData<Trip[]> }) {
  const trips = sortTripsByDate(tripsResource.data)
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null)
  const filteredTrips = selectedCountry === null
    ? trips
    : trips.filter((trip) => trip.country.includes(selectedCountry))

  return (
    <ArchiveLayout title="Trips">
      {!tripsResource.isLoading && !tripsResource.hasError && (
        <>
          <CollectionStatistics
            label="Trip overview"
            heading="Overview"
            statistics={getTripStatistics(trips)}
          />
          {trips.length > 0 && (
            <TripsMap
              trips={trips}
              selectedCountry={selectedCountry}
              onCountrySelect={(country) => setSelectedCountry((current) => current === country ? null : country)}
            />
          )}
        </>
      )}
      {selectedCountry && (
        <div className="trips-map-filter" role="status">
          <span>Showing {filteredTrips.length} {filteredTrips.length === 1 ? 'trip' : 'trips'} in <strong>{selectedCountry}</strong></span>
          <button type="button" onClick={() => setSelectedCountry(null)}>Clear filter</button>
        </div>
      )}
      {!tripsResource.isLoading && !tripsResource.hasError && trips.length > 0 && (
        <PlacesVisited
          key={selectedCountry ?? 'all-countries'}
          trips={trips}
          selectedCountry={selectedCountry}
        />
      )}
      <CollectionSection
        title="Trips"
        resource={tripsResource}
        items={filteredTrips}
        emptyMessage={selectedCountry ? `No trips found in ${selectedCountry}.` : 'No trips to show yet.'}
      >
        {(entries) => (
          <CollectionCardLimit items={entries} label="Trips">
            {(visibleEntries) => (
              <div className="collection-vertical-scroll" role="region" aria-label="Trip cards" tabIndex={0}>
                <TripCards trips={visibleEntries} />
              </div>
            )}
          </CollectionCardLimit>
        )}
      </CollectionSection>
    </ArchiveLayout>
  )
}