import { useState } from 'react'

/**
 * The revision that re-arms the MJPEG tag.
 *
 * Chrome freezes the last frame of a dead multipart stream without firing
 * `onError`, so the tag cannot know that the picture on screen is stale:
 * only the polled status knows it. Every change of the signature (the
 * worker state plus its last error) means the frame on screen belongs to a
 * previous run, so the revision bumps and the tag reconnects to the feed.
 *
 * The bump happens while rendering, before the browser sees the new src:
 * React re-renders with the new revision and only then commits the tag.
 */
export function useFeedRevision(signature: string): number {
  const [revision, setRevision] = useState(0)
  const [previous, setPrevious] = useState(signature)

  if (previous !== signature) {
    setPrevious(signature)
    setRevision((value) => value + 1)
  }

  return revision
}
