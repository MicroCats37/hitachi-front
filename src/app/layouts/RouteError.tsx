import { isRouteErrorResponse, useRouteError } from 'react-router'

import { ErrorState } from '@/components'

export function RouteError() {
  const error = useRouteError()

  const isResponse = isRouteErrorResponse(error)
  const title = isResponse ? `${error.status} ${error.statusText}` : 'Unexpected error'
  const description = isResponse
    ? 'This section could not be loaded.'
    : 'An unexpected error occurred while rendering this route.'

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 md:px-6">
      <ErrorState
        action={() => window.location.reload()}
        actionLabel="Reload page"
        description={description}
        title={title}
      />
    </div>
  )
}
