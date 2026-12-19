import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { ChartSeries } from '@/features/history/types'
import { formatDateTime, utcNsToIso } from '@/shared/utils'

type HistorySeriesTableProps = {
  series: ChartSeries
}

const MAX_ROWS = 40

/**
 * The accessible alternative to the chart. It is the fallback for a screen
 * reader and for a reader who simply wants the numbers.
 */
export function HistorySeriesTable({ series }: HistorySeriesTableProps) {
  const points = series.points
  const visible = points.slice(-MAX_ROWS)

  if (points.length === 0) {
    return null
  }

  return (
    <details className="mt-4 rounded-md border border-border">
      <summary className="cursor-pointer px-3 py-2 text-sm font-medium">
        Recorded samples as a table
        <span className="ml-2 text-xs font-normal text-muted-foreground">
          {points.length > visible.length ? `last ${visible.length} of ${points.length}` : `${points.length}`}
        </span>
      </summary>

      <div className="max-h-72 overflow-auto border-t border-border [scrollbar-gutter:stable]">
        <Table>
          <caption className="sr-only">
            {series.metric.label} in {series.metric.unit}, sampled from the AGX recording.
          </caption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Time (Lima, UTC-5)</TableHead>
              <TableHead scope="col" className="text-right">
                {series.metric.label} ({series.metric.unit})
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...visible].reverse().map((point) => (
              <TableRow key={point.utcNs}>
                <TableCell className="tabular-nums">{stamp(point.utcNs)}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {point.value.toFixed(series.metric.decimals)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </details>
  )
}

/** The instant of a sample, read in the timezone of the plant. */
function stamp(utcNs: string): string {
  const iso = utcNsToIso(utcNs)

  return formatDateTime(iso, iso)
}
