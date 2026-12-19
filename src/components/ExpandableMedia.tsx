import { useState } from 'react'
import type { ReactNode } from 'react'

import { Maximize2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

type ExpandableMediaProps = {
  /**
   * The media and everything drawn over it, as ONE node.
   *
   * The node is moved, never copied: a second copy of an MJPEG tag would
   * open a second multipart connection to the worker.
   */
  children: ReactNode
  /** Title of the expanded window. */
  title: string
  /** Optional line under the title of the expanded window. */
  description?: string
  /** Label of the button that opens the expanded window. */
  expandLabel?: string
  /** Controls rendered next to the expand button. */
  actions?: ReactNode
  /**
   * Called right before the media moves between the inline slot and the
   * expanded window. The owner captures the state of the media there: a
   * video remembers its position and whether it was playing.
   */
  onBeforeMove?: () => void
}

/**
 * A media that opens in a large window.
 *
 * The media is not duplicated: the same node moves from the inline slot to
 * the dialog and back. React owns the node in both places, so the move is a
 * remount - the tag of an MJPEG feed blinks once and opens a new multipart
 * connection, and a video reloads (its owner restores the position).
 *
 * The window is wider than the shadcn default (`sm:max-w-sm`), because
 * reading a processed frame at a glance is the whole point of opening it.
 */
export function ExpandableMedia({
  actions,
  children,
  description,
  expandLabel = 'Expand',
  onBeforeMove,
  title,
}: ExpandableMediaProps) {
  const [expanded, setExpanded] = useState(false)

  const move = (next: boolean) => {
    onBeforeMove?.()
    setExpanded(next)
  }

  return (
    <div className="space-y-2">
      {expanded ? (
        <p className="rounded-md border border-dashed border-border px-3 py-2 text-xs text-muted-foreground">
          {title} is open in a large window. Close it to bring it back here.
        </p>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-end gap-2">
            {actions}
            <Button
              aria-label={`${expandLabel} ${title}`}
              size="sm"
              type="button"
              variant="outline"
              onClick={() => move(true)}
            >
              <Maximize2 />
              {expandLabel}
            </Button>
          </div>

          <div className="min-w-0">{children}</div>
        </>
      )}

      {expanded ? (
        <Dialog onOpenChange={move} open>
          <DialogContent className="max-h-[90vh] overflow-y-auto [scrollbar-gutter:stable] sm:max-w-5xl">
            <DialogHeader>
              <DialogTitle>{title}</DialogTitle>
              {description ? (
                <DialogDescription>{description}</DialogDescription>
              ) : null}
            </DialogHeader>

            {children}
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  )
}
