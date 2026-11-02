export type ApiHealthView = {
  service: string
  reachable: boolean
  edgeGatewayReachable: boolean
  edgeGatewayService: string | null
  edgeGatewayCameras: string[]
  mediaCatalogVideos: number | null
  mediaRootWritable: boolean | null
  influxEnabled: boolean | null
  influxStatus: string | null
  influxBucket: string | null
  mediamtxPathCount: number | null
  mediamtxOnlinePaths: string[]
}

export type SensorHealthView = {
  raspberryOnline: boolean
  raspberryService: string | null
  sampleRateHz: number | null
  published: number | null
  clockSynchronized: boolean
  clockStatus: string | null
  gnssOnline: boolean
  gnssDetected: boolean
  gnssFix: string | null
  gnssSatellites: number | null
  imuOnline: boolean
  imuSampleRateHz: number | null
  storeRecords: number | null
}
