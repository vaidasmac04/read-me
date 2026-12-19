import { useState, type ReactNode } from 'react'

export function CollectionCardLimit<T>({
  items,
  label,
  children,
}: {
  items: T[]
  label: string
  children: (visibleItems: T[]) => ReactNode
}) {
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <div className="collection-card-limit" data-expanded={isExpanded}>
      <div className="collection-card-limit-controls">
        <button
          type="button"
          aria-expanded={isExpanded}
          aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${label}`}
          onClick={() => setIsExpanded((expanded) => !expanded)}
        >
          <span className="collection-card-limit-label">{isExpanded ? 'Collapse' : 'Expand'}</span>
          <svg
            className="collection-card-limit-chevron"
            viewBox="0 0 12 12"
            width="12"
            height="12"
            aria-hidden="true"
          >
            <path d="M3 4.5 L6 7.5 L9 4.5" />
          </svg>
        </button>
      </div>
      {children(items)}
    </div>
  )
}