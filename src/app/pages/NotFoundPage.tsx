import { Link } from 'react-router'

import { EmptyState } from '@/components'

export function NotFoundPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 md:px-6">
      <EmptyState
        action={
          <Link
            className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
            to="/"
          >
            Back to dashboard
          </Link>
        }
        description="The requested page does not exist in this application."
        title="Page not found"
      />
    </div>
  )
}
