import { useState } from 'react'
import { Power } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { PowerShutdownDialog } from '@/features/power/components/PowerShutdownDialog'
import { POWER_TARGETS, type PowerTarget } from '@/features/power/types'

/**
 * The power menu of the top bar.
 *
 * Shutting a machine down is the most destructive thing this console can do,
 * so the menu only ever *offers* the action: the operator picks the machine
 * from the menu and the confirmation happens in the dialog, where the word
 * the device checks is shown and the operator still has to confirm it.
 */
export function PowerMenu() {
  const [target, setTarget] = useState<PowerTarget | null>(null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            aria-label="Power off a machine"
            className="min-h-9"
            size="sm"
            type="button"
            variant="outline"
          >
            <Power aria-hidden="true" className="size-4" />
            <span className="hidden md:inline">Power</span>
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-72">
          <DropdownMenuLabel>Shut down a machine</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {POWER_TARGETS.map((entry) => (
            <DropdownMenuItem key={entry.id} onSelect={() => setTarget(entry.id)}>
              <span className="flex flex-col items-start gap-0.5">
                <span className="font-medium">{entry.label}</span>
                <span className="text-xs text-muted-foreground">{entry.description}</span>
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <PowerShutdownDialog
        onOpenChange={(open) => (open ? undefined : setTarget(null))}
        target={target}
      />
    </>
  )
}
