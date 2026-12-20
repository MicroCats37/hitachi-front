import {
  Activity,
  ChartLine,
  Camera,
  Cog,
  FlaskConical,
  Gauge,
  LayoutDashboard,
  Terminal,
  Video,
  type LucideIcon,
} from 'lucide-react'

export type NavItem = {
  label: string
  to: string
  icon: LucideIcon
  description: string
}

export type NavSection = {
  id: string
  label: string
  items: NavItem[]
}

/**
 * The navigation tree, declared as data so the sidebar, the drawer and the
 * switcher menu all read from the same source (P-13).
 *
 * The order is the order of the operator's loop: what the train is doing now,
 * what it recorded, and then the system itself.
 */
export const navSections: readonly NavSection[] = [
  {
    id: 'monitoring',
    label: 'Monitoring',
    items: [
      {
        label: 'Dashboard',
        to: '/',
        icon: LayoutDashboard,
        description: 'Live overview of the train and the sensors',
      },
      {
        label: 'Cameras',
        to: '/cameras',
        icon: Camera,
        description: 'Live video and control of the GoPro cameras',
      },
      {
        label: 'Sources',
        to: '/sources',
        icon: LayoutDashboard,
        description: 'Every video source with its connection and worker state',
      },
      {
        label: 'Videos',
        to: '/videos',
        icon: Video,
        description: 'Clips recorded on the AGX',
      },
    ],
  },
  {
    id: 'data',
    label: 'Recorded data',
    items: [
      {
        label: 'Telemetry',
        to: '/telemetry',
        icon: Activity,
        description: 'GNSS, IMU and vibration from the sensor stream',
      },
      {
        label: 'History',
        to: '/history',
        icon: ChartLine,
        description: 'Recorded series with selectable charts',
      },
    ],
  },
  {
    id: 'test',
    label: 'Test',
    items: [
      {
        label: 'RTSP test',
        to: '/test',
        icon: FlaskConical,
        description: 'Validate the pantograph worker over RTSP with a looping stream',
      },
    ],
  },
  {
    id: 'system',
    label: 'System',
    items: [
      {
        label: 'System',
        to: '/system',
        icon: Gauge,
        description: 'Health of the AGX, the gateway and the sensor node',
      },
      {
        label: 'API',
        to: '/api',
        icon: Terminal,
        description: 'Every endpoint the AGX publishes, callable from the console',
      },
      {
        label: 'Settings',
        to: '/settings',
        icon: Cog,
        description: 'Local preferences',
      },
    ],
  },
]

export const navItems: readonly NavItem[] = navSections.flatMap((section) => section.items)
