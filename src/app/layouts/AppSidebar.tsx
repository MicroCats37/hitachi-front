import { NavLink, useNavigate } from 'react-router'
import { TrainFront } from 'lucide-react'

import { navSections, type NavItem } from '@/app/nav-config'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useHealth } from '@/features/status/hooks'

type AppSidebarProps = {
  onNavigate?: () => void
}

/**
 * The console rail.
 *
 * The navigation reads as a **track diagram**: a single hairline runs down the
 * rail and every destination is a station on it. The active one carries the
 * signal colour, the others stay hollow. The block on top is the head of the
 * train - it opens the switcher that jumps between surfaces.
 */
export function AppSidebar({ onNavigate }: AppSidebarProps) {
  const navigate = useNavigate()
  const health = useHealth()

  const go = (item: NavItem) => {
    navigate(item.to)
    onNavigate?.()
  }

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <DropdownMenu>
        <DropdownMenuTrigger
          className="group flex w-full items-center gap-3 border-b border-sidebar-border px-4 py-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          aria-label="Switch surface"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-md bg-sidebar-accent text-sidebar-accent-foreground">
            <TrainFront aria-hidden="true" className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">Hitachi</span>
            <span className="block truncate text-xs text-muted-foreground">
              {health.isPending
                ? 'Checking the link…'
                : health.isError
                  ? 'AGX unreachable'
                  : health.data.reachable
                    ? 'AGX online'
                    : 'AGX degraded'}
            </span>
          </span>
          <svg
            aria-hidden="true"
            className="size-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
          </svg>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="start" className="w-64">
          <DropdownMenuLabel>Surfaces</DropdownMenuLabel>
          {navSections.map((section, index) => (
            <div key={section.id}>
              {index > 0 ? <DropdownMenuSeparator /> : null}
              <DropdownMenuLabel className="text-[0.7rem] tracking-wide">
                {section.label}
              </DropdownMenuLabel>
              {section.items.map((item) => (
                <DropdownMenuItem key={item.to} onSelect={() => go(item)}>
                  <item.icon aria-hidden="true" className="size-4 text-muted-foreground" />
                  <span className="flex-1">{item.label}</span>
                </DropdownMenuItem>
              ))}
            </div>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <nav aria-label="Primary" className="flex-1 overflow-y-auto px-4 py-5 [scrollbar-gutter:stable]">
        {navSections.map((section) => (
          <div className="mb-5 last:mb-0" key={section.id}>
            <p className="mb-1.5 pl-9 text-xs text-muted-foreground">{section.label}</p>
            <ul className="relative space-y-0.5">
              <span
                aria-hidden="true"
                className="absolute top-2 bottom-2 left-[15px] w-px bg-sidebar-border"
              />
              {section.items.map((item) => (
                <li className="relative" key={item.to}>
                  <NavLink
                    className="group relative flex items-center gap-3 rounded-md py-2 pr-3 pl-9 text-sm text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none"
                    end={item.to === '/'}
                    onClick={onNavigate}
                    to={item.to}
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          aria-hidden="true"
                          className={`absolute left-[11px] size-2 rounded-full transition-colors ${
                            isActive
                              ? 'bg-sky-400 ring-4 ring-sky-400/15'
                              : 'bg-sidebar-accent ring-1 ring-sidebar-border group-hover:bg-muted-foreground'
                          }`}
                        />
                        <item.icon
                          aria-hidden="true"
                          className={`size-4 transition-colors ${
                            isActive ? 'text-sky-300' : 'text-muted-foreground'
                          }`}
                        />
                        {item.label}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  )
}
