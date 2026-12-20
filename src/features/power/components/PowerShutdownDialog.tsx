import { useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { usePowerCommand } from '@/features/power/hooks'
import {
  POWER_CONFIRM_TOKEN,
  POWER_TARGETS,
  type PowerTarget,
} from '@/features/power/types'

type PowerShutdownDialogProps = {
  target: PowerTarget | null
  onOpenChange: (open: boolean) => void
}

/**
 * The confirmation of a power command.
 *
 * Two things stand between a stray click and a dead machine: the operator
 * names the machine and confirms the word the device checks. The token is
 * pre-filled, so the operator only has to read it and press the button; the
 * device checks that same word again, so the console and the device agree on
 * what a confirmation is.
 */
export function PowerShutdownDialog({ target, onOpenChange }: PowerShutdownDialogProps) {
  const command = usePowerCommand()
  const [token, setToken] = useState(POWER_CONFIRM_TOKEN)
  const [reason, setReason] = useState('end of operation')
  const [force, setForce] = useState(false)

  const descriptor = POWER_TARGETS.find((entry) => entry.id === target) ?? null

  const close = () => {
    onOpenChange(false)
    setToken(POWER_CONFIRM_TOKEN)
    setForce(false)
    command.reset()
  }

  const ready =
    descriptor !== null &&
    token.trim().toUpperCase() === POWER_CONFIRM_TOKEN &&
    !command.isPending

  const send = () => {
    if (!descriptor || !ready) {
      return
    }

    command.mutate({
      target: descriptor.id,
      reason: reason.trim().length > 0 ? reason.trim() : 'end of operation',
      force,
    })
  }

  return (
    <Dialog onOpenChange={(open) => (open ? undefined : close())} open={target !== null}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Power off {descriptor?.label ?? 'the machine'}</DialogTitle>
          <DialogDescription>
            {descriptor?.description ??
              'The machine is asked to shut down cleanly through the AGX.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="power-reason">Reason</Label>
            <Input
              id="power-reason"
              onChange={(event) => setReason(event.target.value)}
              value={reason}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="power-token">Confirmation token</Label>
            <Input
              autoComplete="off"
              id="power-token"
              onChange={(event) => setToken(event.target.value)}
              placeholder={POWER_CONFIRM_TOKEN}
              value={token}
            />
            <p className="text-xs text-muted-foreground">
              The token is pre-filled with {POWER_CONFIRM_TOKEN}. The device checks the same
              word before it acts.
            </p>
          </div>

          {descriptor?.id === 'raspberry' ? (
            <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
              <Label className="text-sm" htmlFor="power-force">
                Force
              </Label>
              <Switch
                checked={force}
                id="power-force"
                onCheckedChange={setForce}
              />
            </div>
          ) : null}

          {descriptor?.id === 'raspberry' ? (
            <p className="text-xs text-muted-foreground">
              Force programs the Raspberry even when its health preflight fails.
            </p>
          ) : null}

          {command.isError ? (
            <p className="text-xs text-destructive" role="alert">
              {command.error.kind === 'http' && command.error.status === 404
                ? 'The power endpoints are not published on this device yet.'
                : command.error.kind === 'http' && command.error.status === 503
                  ? `${command.error.message}. The device could not run the privileged wrapper, so nothing was powered off.`
                  : command.error.message}
            </p>
          ) : null}

          {command.isSuccess ? (
            <div className="rounded-md border border-border p-3">
              <p className="text-sm font-medium">
                {command.data.ok === false ? 'The device refused the command' : 'Command accepted'}
              </p>
              {command.data.message ? (
                <p className="mt-1 text-xs text-muted-foreground">{command.data.message}</p>
              ) : null}
              {command.data.preflight?.reason ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  Preflight: {command.data.preflight.reason}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>

        <DialogFooter>
          <Button
            disabled={command.isPending}
            type="button"
            variant="outline"
            onClick={close}
          >
            Cancel
          </Button>
          <Button
            disabled={!ready}
            type="button"
            variant="destructive"
            onClick={send}
          >
            {command.isPending ? 'Sending...' : `Power off ${descriptor?.label ?? ''}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
