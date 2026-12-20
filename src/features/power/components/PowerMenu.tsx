import { useState } from 'react'
import { Power } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { PowerShutdownDialog } from '@/features/power/components/PowerShutdownDialog'
import type { PowerTarget } from '@/features/power/types'

/**
 * The machine the button powers down: the AGX, the one that serves this
 * console.
 */
const DEFAULT_TARGET: PowerTarget = 'agx'

/**
 * The power button of the top bar.
 *
 * Shutting a machine down is the most destructive thing this console can do,
 * so the button only ever *offers* the action: the confirmation happens in the
 * dialog, where the operator types the word the device expects and provides
 * the key it checks.
 *
 * The target is not asked: there is one button for the machine that serves
 * this console, and the dialog still makes the operator confirm it.
 */
export function PowerMenu() {
  const [target, setTarget] = useState<PowerTarget | null>(null)

  return (
    <>
      <Button
        aria-label="Power off a machine"
        className="min-h-9"
        size="sm"
        type="button"
        variant="outline"
        onClick={() => setTarget(DEFAULT_TARGET)}
      >
        <Power aria-hidden="true" className="size-4" />
        <span className="hidden md:inline">Power</span>
      </Button>

      <PowerShutdownDialog
        onOpenChange={(open) => (open ? undefined : setTarget(null))}
        target={target}
      />
    </>
  )
}
