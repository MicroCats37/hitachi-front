import { Button } from '@/components/ui/button'

type ErrorStateProps = {
  title: string
  description: string
  action?: () => void
  actionLabel?: string
}

export function ErrorState({ title, description, action, actionLabel = 'Try again' }: ErrorStateProps) {
  return (
    <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-5" role="alert">
      <h3 className="font-medium text-destructive">{title}</h3>
      <p className="mt-1 text-sm text-destructive/90">{description}</p>
      {action ? (
        <Button className="mt-4" type="button" variant="outline" size="sm" onClick={action}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  )
}
