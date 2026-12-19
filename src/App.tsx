import { useEffect, useState } from 'react'
import { fetchHikes } from './data/hikesService'
import { fetchJobs } from './data/jobsService'
import { fetchRuns } from './data/runsService'
import { fetchTrips } from './data/tripsService'
import { useAsyncData } from './hooks/useAsyncData'
import { ArchivePage, type ArchiveCollection } from './pages/ArchivePage'
import { HomePage } from './pages/HomePage'
import { YearReviewPage } from './pages/YearReviewPage'
import './App.css'

function getHashRoute(): string {
  const hash = window.location.hash.slice(1)
  return hash.startsWith('/') ? hash : '/'
}

function App() {
  const jobsResource = useAsyncData(fetchJobs, [])
  const runsResource = useAsyncData(fetchRuns, [])
  const tripsResource = useAsyncData(fetchTrips, [])
  const hikesResource = useAsyncData(fetchHikes, [])
  const [route, setRoute] = useState(getHashRoute)

  useEffect(() => {
    const updateRoute = () => {
      setRoute(getHashRoute())
      if (!window.location.hash || window.location.hash.startsWith('#/')) {
        window.scrollTo(0, 0)
      }
    }

    window.addEventListener('hashchange', updateRoute)
    return () => window.removeEventListener('hashchange', updateRoute)
  }, [])

  const pageResources = { jobsResource, runsResource, tripsResource, hikesResource }

  if (route === '/') {
    return <HomePage {...pageResources} />
  }

  const collection = route.slice(1)
  if (collection === 'jobs' || collection === 'runs' || collection === 'trips' || collection === 'hikes') {
    return <ArchivePage collection={collection as ArchiveCollection} {...pageResources} />
  }

  const yearReviewMatch = route.match(/^\/years\/(\d{4})$/)
  if (yearReviewMatch) {
    return (
      <YearReviewPage
        year={Number(yearReviewMatch[1])}
        hikesResource={hikesResource}
        runsResource={runsResource}
        tripsResource={tripsResource}
      />
    )
  }

  return (
    <main className="page-shell archive-page">
      <header className="archive-header">
        <a className="back-home-link" href="#/">Back home <span aria-hidden="true">↗</span></a>
        <p className="section-kicker">Not found</p>
        <h1>Page not found</h1>
      </header>
    </main>
  )
}

export default App
