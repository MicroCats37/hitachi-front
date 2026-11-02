export type WhepConnectionState = 'connecting' | 'live' | 'connection-lost'

export type WhepSessionOptions = {
  url: string
  iceServers?: RTCIceServer[]
  onStream: (stream: MediaStream) => void
  onConnectionState: (state: WhepConnectionState, detail?: string) => void
  onRejected: (status: number, body: string) => void
  onFailure: (detail: string) => void
}

export type WhepSession = {
  close: () => void
}

/**
 * WHEP transport only. It owns the RTCPeerConnection lifecycle, the SDP
 * offer/answer exchange and the session teardown. It knows nothing about
 * cameras, MediaMTX error bodies or UI state — a rejected HTTP answer is
 * handed back raw so the caller can classify it.
 */
export function startWhepSession(options: WhepSessionOptions): WhepSession {
  const controller = new AbortController()
  let sessionUrl: string | null = null
  let closed = false

  const peerConnection = new RTCPeerConnection({ iceServers: options.iceServers ?? [] })

  const close = () => {
    if (closed) {
      return
    }

    closed = true
    controller.abort()
    peerConnection.close()

    if (sessionUrl) {
      void fetch(sessionUrl, { method: 'DELETE' }).catch(() => undefined)
    }
  }

  peerConnection.ontrack = (event) => {
    options.onStream(event.streams[0])
  }

  peerConnection.onconnectionstatechange = () => {
    if (closed) {
      return
    }

    if (peerConnection.connectionState === 'connected') {
      options.onConnectionState('live')
    }

    if (peerConnection.connectionState === 'failed') {
      options.onConnectionState('connection-lost', 'The media connection failed')
    }
  }

  const negotiate = async () => {
    options.onConnectionState('connecting')

    try {
      peerConnection.addTransceiver('video', { direction: 'recvonly' })

      const offer = await peerConnection.createOffer()
      await peerConnection.setLocalDescription(offer)

      const response = await fetch(options.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/sdp' },
        body: peerConnection.localDescription?.sdp ?? '',
        signal: controller.signal,
      })

      const location = response.headers.get('location')

      if (location) {
        // The session URL is resolved against the document, not against the
        // request URL: the request URL can be relative when the media server
        // is reached through the same-origin dev proxy, and `new URL` rejects
        // a relative base.
        sessionUrl = new URL(location, document.baseURI).toString()
      }

      if (!response.ok) {
        options.onRejected(response.status, await response.text())
        return
      }

      const answer = await response.text()
      await peerConnection.setRemoteDescription({ type: 'answer', sdp: answer })
    } catch (error) {
      if (closed || controller.signal.aborted) {
        return
      }

      options.onFailure(error instanceof Error ? error.message : 'The media connection failed')
    }
  }

  void negotiate()

  return { close }
}
