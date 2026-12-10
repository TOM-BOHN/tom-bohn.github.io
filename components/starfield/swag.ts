/** A light string's swag: a quadratic curve from (x0, yTop), dipping to ySag midway, to (x1, yTop). */
export interface Swag {
  x0: number
  x1: number
  yTop: number
  ySag: number
}

/** The point `t` (0 to 1) of the way along. */
export const swagPoint = ({ x0, x1, yTop, ySag }: Swag, t: number) => ({
  x: x0 + (x1 - x0) * t,
  y: yTop + 4 * t * (1 - t) * (ySag - yTop),
})

export const swagPath = ({ x0, x1, yTop, ySag }: Swag) =>
  `M${x0} ${yTop} Q${(x0 + x1) / 2} ${2 * ySag - yTop} ${x1} ${yTop}`
