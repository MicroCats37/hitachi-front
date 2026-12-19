import type { NormalizedRectValue } from '@/features/pantograph/schemas'

/**
 * The crop of the search area, as a view of the JPEG the worker sent.
 *
 * The worker draws the search area INSIDE the processed frame, so the
 * border is already in the pixels: the browser cannot take it out. The only
 * thing the client can do is crop the picture, and that is what this module
 * computes.
 */

/**
 * How much of the search area is trimmed on every side before cropping.
 *
 * A crop that ends exactly on the boundary of the search area would keep
 * the drawn border on screen. The inset pushes that border out of frame:
 * 2% of the search area on every side, which is far more than the width of
 * the line the worker draws.
 */
export const ROI_CROP_INSET = 0.02

/** The smallest crop the maths accepts, so a degenerate search area cannot break it. */
const MIN_CROP = 0.01

export type RoiCrop = {
  /** The CSS transform of the media inside the frame box. */
  transform: string
  /** The part of the frame the crop shows, in normalized units. */
  rect: NormalizedRectValue
  /** The proportions of the cropped region, as a width / height ratio. */
  aspect: number
}

/**
 * The CSS transform that crops the processed frame to the search area.
 *
 * The picture is scaled up and moved so that the search area fills the box
 * exactly: nothing outside the search area is left on screen, and the drawn
 * border of the search area is out of frame.
 *
 * The scale is uniform, so the picture is never distorted. That is why the
 * box of the preview takes the proportions of the cropped region
 * (`aspect`): a box with the proportions of the whole frame would have to
 * distort the search area or cut a part of it off.
 *
 * The transform expects the element that holds the picture to fill the
 * width of the box and to keep the proportions of the frame, and to carry
 * `transform-origin: 0 0`.
 */
export function roiCrop(
  roi: NormalizedRectValue,
  frameAspect: number,
  inset = ROI_CROP_INSET,
): RoiCrop {
  const width = Math.max(roi.width * (1 - inset * 2), MIN_CROP)
  const height = Math.max(roi.height * (1 - inset * 2), MIN_CROP)
  const x = roi.x + roi.width * inset
  const y = roi.y + roi.height * inset

  // The element holds the whole frame and is as wide as the box, so the
  // width of the search area is the factor of the zoom.
  const scale = 1 / width

  // The cropped region keeps the proportions of the frame it comes from.
  const aspect = (width * frameAspect) / height

  return {
    rect: { x, y, width, height },
    aspect,
    transform: `translate(${-x * scale * 100}%, ${-y * scale * 100}%) scale(${scale})`,
  }
}
