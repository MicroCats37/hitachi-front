import type { HealthResponse, SensorsHealthResponse } from '@/features/status/schemas'
import type { ApiHealthView, SensorHealthView } from '@/features/status/types'

export function toApiHealthView(payload: HealthResponse): ApiHealthView {
  return {
    service: payload.service,
    reachable: payload.ok,
    edgeGatewayReachable: payload.edge_gateway_reachable,
    edgeGatewayService: payload.edge_gateway?.service ?? null,
    edgeGatewayCameras: payload.edge_gateway?.cameras ?? [],
    mediaCatalogVideos: payload.media_catalog?.videos ?? null,
    mediaRootWritable: payload.media_root?.writable ?? null,
    influxEnabled: payload.influx?.enabled ?? null,
    influxStatus: payload.influx?.health?.status ?? null,
    influxBucket: payload.influx?.bucket ?? null,
    mediamtxPathCount: payload.mediamtx?.path_count ?? null,
    mediamtxOnlinePaths: payload.mediamtx?.online_paths ?? [],
  }
}

export function toSensorHealthView(payload: SensorsHealthResponse): SensorHealthView {
  const raspberry = payload.raspberry
  const sensors = raspberry?.sensors

  return {
    raspberryOnline: raspberry?.ok === true,
    raspberryService: raspberry?.service ?? null,
    sampleRateHz: raspberry?.sample_rate_hz ?? null,
    published: raspberry?.published ?? null,
    clockSynchronized: raspberry?.clock?.synchronized === true,
    clockStatus: raspberry?.clock?.status ?? null,
    gnssOnline: sensors?.zed_f9r?.available === true,
    gnssDetected: sensors?.zed_f9r?.detected === true,
    gnssFix: sensors?.zed_f9r?.fix?.fix_type_name ?? null,
    gnssSatellites: sensors?.zed_f9r?.fix?.num_sv ?? null,
    imuOnline: sensors?.icm20948?.available === true,
    imuSampleRateHz: sensors?.icm20948?.sample_rate_hz ?? null,
    storeRecords: raspberry?.store?.records ?? null,
  }
}
