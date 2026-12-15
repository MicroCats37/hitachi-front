import { useState } from 'react'

import { ConfirmDialog } from '@/components'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useApiCall } from '@/features/api/hooks'
import type { ApiEndpoint } from '@/features/api/types'
import { isCallable, pathPlaceholders, resolvePath } from '@/features/api/utils'

import { ApiMethodTag } from './ApiMethodTag'
import { ApiResponseView } from './ApiResponseView'

type ApiEndpointRowProps = {
  endpoint: ApiEndpoint
}

/**
 * One endpoint of the AGX.
 *
 * The path parameters and the query parameters are inputs, so the operator
 * composes the call instead of guessing a URL. A command that changes the
 * system is confirmed before it is sent.
 */
export function ApiEndpointRow({ endpoint }: ApiEndpointRowProps) {
  const call = useApiCall()
  const [values, setValues] = useState<Record<string, string>>({})
  const [body, setBody] = useState('')
  const [confirming, setConfirming] = useState(false)

  const placeholders = pathPlaceholders(endpoint.path)
  const queryParams = endpoint.parameters.filter((parameter) => parameter.in === 'query')
  const writes = endpoint.method !== 'GET'
  const ready = isCallable(endpoint, values)

  const run = () => {
    const path = resolvePath(endpoint.path, values)

    call.mutate(
      {
        method: endpoint.method.toLowerCase() as 'get' | 'post' | 'put' | 'delete',
        path,
        query: Object.fromEntries(
          queryParams
            .filter((parameter) => (values[parameter.name] ?? '').trim().length > 0)
            .map((parameter) => [parameter.name, values[parameter.name]]),
        ),
        body: writes ? body : undefined,
      },
      { onSettled: () => setConfirming(false) },
    )
  }

  const request = () => {
    if (writes) {
      setConfirming(true)

      return
    }

    run()
  }

  return (
    <li className="border-b border-border px-3 py-3 last:border-b-0">
      <div className="flex flex-wrap items-center gap-3">
        <ApiMethodTag method={endpoint.method} />
        <code className="min-w-0 flex-1 truncate text-sm text-foreground">
          {endpoint.path}
        </code>
        <Button
          disabled={!ready || call.isPending}
          size="sm"
          type="button"
          variant="outline"
          onClick={request}
        >
          {call.isPending ? 'Calling...' : 'Call'}
        </Button>
      </div>

      {endpoint.operation.summary ? (
        <p className="mt-1 text-xs text-muted-foreground">{endpoint.operation.summary}</p>
      ) : null}

      {placeholders.length > 0 || queryParams.length > 0 ? (
        <details className="mt-2">
          <summary className="cursor-pointer text-xs text-muted-foreground">
            Parameters
            {placeholders.length > 0 ? ` (${placeholders.length} required)` : ''}
          </summary>

          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {placeholders.map((name) => (
              <div className="space-y-1" key={name}>
                <Label htmlFor={`${endpoint.method}-${endpoint.path}-${name}`}>{name}</Label>
                <Input
                  id={`${endpoint.method}-${endpoint.path}-${name}`}
                  placeholder="required"
                  value={values[name] ?? ''}
                  onChange={(event) =>
                    setValues((current) => ({ ...current, [name]: event.target.value }))
                  }
                />
              </div>
            ))}

            {queryParams.map((parameter) => (
              <div className="space-y-1" key={parameter.name}>
                <Label htmlFor={`${endpoint.method}-${endpoint.path}-q-${parameter.name}`}>
                  {parameter.name}
                </Label>
                <Input
                  id={`${endpoint.method}-${endpoint.path}-q-${parameter.name}`}
                  placeholder={parameter.description ?? 'optional'}
                  value={values[parameter.name] ?? ''}
                  onChange={(event) =>
                    setValues((current) => ({ ...current, [parameter.name]: event.target.value }))
                  }
                />
              </div>
            ))}
          </div>
        </details>
      ) : null}

      {writes ? (
        <details className="mt-2">
          <summary className="cursor-pointer text-xs text-muted-foreground">Request body</summary>
          <Textarea
            className="mt-2 font-mono text-xs"
            placeholder={'{ }'}
            rows={3}
            value={body}
            onChange={(event) => setBody(event.target.value)}
          />
        </details>
      ) : null}

      {call.isError ? (
        <p className="mt-2 text-xs text-destructive" role="alert">
          {call.error.message}
        </p>
      ) : null}

      {call.data ? (
        <ApiResponseView
          body={call.data.body}
          contentType={call.data.contentType}
          durationMs={call.data.durationMs}
          ok={call.data.ok}
          status={call.data.status}
        />
      ) : null}

      <ConfirmDialog
        confirmLabel="Send the command"
        description={`${endpoint.method} ${endpoint.path} changes the state of the system.`}
        open={confirming}
        pending={call.isPending}
        title="Send this command?"
        onConfirm={run}
        onOpenChange={(open) => (open ? undefined : setConfirming(false))}
      />
    </li>
  )
}
