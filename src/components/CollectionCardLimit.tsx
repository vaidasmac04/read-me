import { useState, type ReactNode } from 'react'

const expandControlThreshold = 6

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
  const showControl = items.length > expandControlThreshold

  return (
    <div className="collection-card-limit" data-expanded={isExpanded}>
      {showControl && (
        <div className="collection-card-limit-controls">
          <button
            type="button"
            aria-expanded={isExpanded}
            aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${label}`}
            onClick={() => setIsExpanded((expanded) => !expanded)}
          >
            {isExpanded ? 'Collapse' : 'Expand all'}
          </button>
        </div>
      )}
      {children(items)}
    </div>
  )
}