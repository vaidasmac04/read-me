import type { JobEntry } from '../data/jobsService'
import type { Hike } from '../data/hikesService'
import type { Run } from '../data/runsService'
import type { Trip } from '../data/tripsService'
import type { AsyncData } from '../hooks/useAsyncData'
import { CollectionSection } from '../components/CollectionSection'
import { CollectionStatistics } from '../components/CollectionStatistics'
import { HikeCards } from '../components/HikeCards'
import { JobCards } from '../components/JobCards'
import { RunCards } from '../components/RunCards'
import { TripCards } from '../components/TripCards'
import { sortHikesByDate, sortJobsByDate, sortRunsByDate, sortTripsByDate } from '../utils/collectionSorting'
import { getHikeStatistics, getLongestHikeStatistics, getRunBestResults, getRunStatistics, getTripStatistics } from '../utils/collectionStatistics'
import { formatDate } from '../utils/dateFormatting'
import { getAvailableReviewYears } from '../utils/yearReview'

interface HomePageProps {
  jobsResource: AsyncData<JobEntry[]>
  hikesResource: AsyncData<Hike[]>
  runsResource: AsyncData<Run[]>
  tripsResource: AsyncData<Trip[]>
}

export function HomePage({ jobsResource, hikesResource, runsResource, tripsResource }: HomePageProps) {
  const jobs = sortJobsByDate(jobsResource.data)
  const hikes = sortHikesByDate(hikesResource.data)
  const runs = sortRunsByDate(runsResource.data)
  const trips = sortTripsByDate(tripsResource.data)
  const reviewDataReady = [hikesResource, runsResource, tripsResource]
    .every((resource) => !resource.isLoading && !resource.hasError)
  const reviewYears = getAvailableReviewYears(trips, hikes, runs)
  const latestActivities = [
    ...trips.map((trip) => ({
      type: 'Trip' as const,
      date: trip.toDate ?? trip.fromDate ?? '',
      key: `${trip.fromDate ?? ''}-${trip.toDate ?? ''}-${trip.country.join('-')}`,
      title: trip.country.join(' · ') || trip.title || 'Trip',
      detail: [trip.title, trip.season, trip.region].filter(Boolean).join(' · '),
      icon: '✈',
    })),
    ...runs.map((run) => ({
      type: run.type === 'race' ? 'Race' as const : 'Run' as const,
      date: run.date,
      key: `${run.date}-${run.distanceKm}-${run.durationSeconds}`,
      title: run.name ?? run.distanceName ?? `${run.distanceKm} km run`,
      detail: formatDate(run.date),
      icon: '↗',
    })),
    ...hikes.map((hike) => ({
      type: 'Hike' as const,
      date: hike.date,
      key: `${hike.date}-${hike.title}`,
      title: hike.title,
      detail: `${hike.city}, ${hike.country} · ${formatDate(hike.date)}`,
      icon: '⌁',
    })),
  ]
    .sort((first, second) => second.date.localeCompare(first.date))
    .slice(0, 3)

  return (
    <main className="page-shell">
      <header className="hero-section">
        <nav className="site-nav" aria-label="Main navigation">
          <details className="archive-menu">
            <summary className="nav-archive-link">Explore my archive <span className="archive-menu-chevron" aria-hidden="true" /></summary>
            <div className="archive-menu-options">
              <a href="#/jobs">Career <span aria-hidden="true">↗</span></a>
              <a href="#/trips">Travels <span aria-hidden="true">↗</span></a>
              <a href="#/runs">Running <span aria-hidden="true">↗</span></a>
            </div>
          </details>
        </nav>
        <div className="hero-copy">
          <h1><span className="hero-heading-primary">Hi, I’m Vaidas<span className="hero-period">.</span></span></h1>
          <div className="hero-interests" aria-label="Interests">
            <span>✳ Travel</span>
            <span>⌁ Running</span>
            <span>✦ Coding</span>
          </div>
        </div>

        <div className="hero-visual" aria-label="A snapshot of Vaidas's travel, running, and hiking archive">
          <div className="hero-orbit hero-orbit-one" />
          <div className="hero-orbit hero-orbit-two" />
          <div className="dashboard-card">
            <div className="dashboard-stats">
              <div><strong>{trips.length}</strong><span>TRIPS</span></div>
              <div><strong>{runs.length}</strong><span>RUNS</span></div>
              <div><strong>{hikes.length}</strong><span>HIKES</span></div>
            </div>
            <div className="dashboard-activities">
              <p className="recent-label">LATEST ACTIVITIES</p>
              <ul className="activity-list">
                {latestActivities.map((activity) => (
                  <li className="activity-item" key={`${activity.type}-${activity.key}`}>
                    <span className="activity-icon" aria-hidden="true">{activity.icon}</span>
                    <span className="activity-copy">
                      <strong>{activity.title}</strong>
                      <span>{activity.detail}</span>
                    </span>
                    <span className="activity-kind">{activity.type}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </header>

      {reviewDataReady && reviewYears.length > 0 && (
        <section className="content-section year-review-index">
          <div className="section-heading">
            <p className="section-kicker">Year in Review</p>
            <h2>Explore by year</h2>
          </div>
          <nav className="year-review-links" aria-label="Year-in-review pages">
            {reviewYears.map((year) => (
              <a className="year-review-link" href={`#/years/${year}`} key={year}>
                <span>{year}</span><span aria-hidden="true">↗</span>
              </a>
            ))}
          </nav>
        </section>
      )}

      <CollectionSection title="Jobs" href="#/jobs" actionLabel="See all jobs" resource={jobsResource} items={jobs} emptyMessage="No jobs to show yet." enableCardNavigation>
        {(entries) => <JobCards entries={entries} />}
      </CollectionSection>
      <CollectionSection
        title="Trips"
        href="#/trips"
        actionLabel="See all trips"
        resource={tripsResource}
        items={trips}
        emptyMessage="No trips to show yet."
        enableCardNavigation
        beforeContent={!tripsResource.isLoading && !tripsResource.hasError
          ? <CollectionStatistics
            label="Trip overview"
            heading="Overview"
            statistics={getTripStatistics(tripsResource.data)}
          />
          : null}
      >
        {(entries) => <TripCards trips={entries} />}
      </CollectionSection>
      <CollectionSection
        title="Hikes"
        href="#/hikes"
        actionLabel="See all hikes"
        resource={hikesResource}
        items={hikes}
        emptyMessage="No hikes to show yet."
        enableCardNavigation
        beforeContent={!hikesResource.isLoading && !hikesResource.hasError
          ? <>
            <CollectionStatistics
              label="Hike overview"
              heading="Overview"
              statistics={getHikeStatistics(hikesResource.data)}
            />
            <CollectionStatistics
              label="Hike records"
              heading="Records"
              statistics={getLongestHikeStatistics(hikesResource.data)}
            />
          </>
          : null}
      >
        {(entries) => <HikeCards hikes={entries} />}
      </CollectionSection>
      <CollectionSection
        title="Runs"
        href="#/runs"
        actionLabel="See all runs"
        resource={runsResource}
        items={runs}
        emptyMessage="No runs to show yet."
        beforeContent={!runsResource.isLoading && !runsResource.hasError
          ? <>
            <CollectionStatistics
              label="Run overview"
              heading="Overview"
              statistics={getRunStatistics(runs)}
            />
          </>
          : null}
      >
        {(entries) => {
          const trainingEntries = entries.filter((run) => run.type === 'training')
          const raceEntries = entries.filter((run) => run.type === 'race')

          return (
            <div className="run-subsections">
              <CollectionSection
                title="Training"
                resource={runsResource}
                items={trainingEntries}
                emptyMessage="No training runs to show yet."
                enableCardNavigation
                beforeContent={<CollectionStatistics
                  label="Training overview"
                  heading="Training overview"
                  statistics={getRunStatistics(trainingEntries, 'training runs')}
                />}
              >
                {(trainingRuns) => <RunCards runs={trainingRuns} />}
              </CollectionSection>
              <CollectionSection
                title="Races"
                resource={runsResource}
                items={raceEntries}
                emptyMessage="No races to show yet."
                enableCardNavigation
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
                {(raceRuns) => <RunCards runs={raceRuns} />}
              </CollectionSection>
            </div>
          )
        }}
      </CollectionSection>
    </main>
  )
}