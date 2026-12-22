import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { Menu } from 'lucide-react'

import { AppSidebar } from '@/app/layouts/AppSidebar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CaptureTitleProvider } from '@/features/cameras/CaptureTitleProvider'
import { useCaptureTitle } from '@/features/cameras/useCaptureTitle'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { CameraStatusBadges } from '@/features/cameras/components'
import { PowerMenu } from '@/features/power/components'
import { ServiceStatusStrip } from '@/features/status/components'

export function AppLayout() {
  return (
    <CaptureTitleProvider>
      <AppLayoutContent />
    </CaptureTitleProvider>
  )
}

function AppLayoutContent() {
  const location = useLocation()
  const mainRef = useRef<HTMLElement>(null)
  const [navOpen, setNavOpen] = useState(false)
  const { title, setTitle } = useCaptureTitle()

  useEffect(() => {
    mainRef.current?.querySelector<HTMLElement>('h1')?.focus()
  }, [location.pathname])

  return (
    <div className="flex min-h-svh bg-background text-foreground">
      <a
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
        href="#main"
      >
        Skip to main content
      </a>

      {/* The rail is persistent from the desktop breakpoint; below it the same
          tree is reachable from the drawer. */}
      <aside className="sticky top-0 hidden h-svh w-64 shrink-0 border-r border-border lg:block">
        <AppSidebar />
      </aside>

      <Sheet onOpenChange={setNavOpen} open={navOpen}>
        <SheetContent className="p-0" side="left">
          <AppSidebar onNavigate={() => setNavOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-border bg-card">
          <div className="mx-auto flex w-full max-w-7xl items-center justify-end gap-3 px-4 py-3 md:px-6">
            <Button
              aria-label="Open the navigation"
              className="lg:hidden"
              size="icon"
              type="button"
              variant="ghost"
              onClick={() => setNavOpen(true)}
            >
              <Menu aria-hidden="true" />
            </Button>

            <div className="mr-auto w-full max-w-xs">
              <Label className="sr-only" htmlFor="capture-title">
                Video title
              </Label>
              <Input
                id="capture-title"
                maxLength={200}
                placeholder="Video title (optional)"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
              />
            </div>

            <div aria-live="polite" className="flex flex-wrap items-center justify-end gap-2">
              <ServiceStatusStrip />
              <CameraStatusBadges />
            </div>

            <span aria-hidden="true" className="mx-1 hidden h-6 w-px bg-border lg:block" />

            <PowerMenu />
          </div>
        </header>

        <main
          className="mx-auto w-full max-w-7xl min-w-0 flex-1 px-4 py-6 outline-none md:px-6"
          id="main"
          ref={mainRef}
          tabIndex={-1}
        >
          <Outlet />
        </main>

        <footer className="border-t border-border bg-card">
          <div className="mx-auto w-full max-w-7xl px-4 py-4 text-xs text-muted-foreground md:px-6">
            HITACHI - AGX Core, GoPro cameras and sensor telemetry
          </div>
        </footer>
      </div>
    </div>
  )
}
