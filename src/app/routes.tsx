import type { RouteObject } from 'react-router'

import { AppLayout } from '@/app/layouts/AppLayout'
import { RouteError } from '@/app/layouts/RouteError'
import {
  ApiPage,
  CamerasPage,
  DashboardPage,
  HistoryPage,
  NotFoundPage,
  SettingsPage,
  SourcesPage,
  SystemPage,
  TelemetryPage,
  TestPage,
  VideosPage,
} from '@/app/pages'

const errorElement = <RouteError />

export const routes: RouteObject[] = [
  {
    element: <AppLayout />,
    errorElement,
    children: [
      { index: true, element: <DashboardPage />, errorElement },
      { path: 'cameras', element: <CamerasPage />, errorElement },
      { path: 'sources', element: <SourcesPage />, errorElement },
      { path: 'videos', element: <VideosPage />, errorElement },
      { path: 'telemetry', element: <TelemetryPage />, errorElement },
      { path: 'history', element: <HistoryPage />, errorElement },
      { path: 'system', element: <SystemPage />, errorElement },
      { path: 'api', element: <ApiPage />, errorElement },
      { path: 'settings', element: <SettingsPage />, errorElement },
      { path: 'test', element: <TestPage />, errorElement },
      { path: '*', element: <NotFoundPage />, errorElement },
    ],
  },
]
