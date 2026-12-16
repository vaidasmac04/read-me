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
          {isExpanded ? 'Collapse' : 'Expand'}
        </button>
      </div>
      {children(items)}
    </div>
  )
}