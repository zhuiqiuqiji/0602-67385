import type { Point } from './useCanvasEngine'

export type FoldMode = 2 | 4 | 6 | 8

export interface SymmetryConfig {
  fold: FoldMode
  center: Point
  size: number
}

export function useSymmetry() {
  function getFoldAngles(fold: FoldMode): number[] {
    const count = fold
    const angleStep = (Math.PI * 2) / count
    const angles: number[] = []
    for (let i = 0; i < count; i++) {
      angles.push(angleStep * i)
    }
    return angles
  }

  function rotatePoint(p: Point, center: Point, angle: number): Point {
    const dx = p.x - center.x
    const dy = p.y - center.y
    return {
      x: center.x + dx * Math.cos(angle) - dy * Math.sin(angle),
      y: center.y + dx * Math.sin(angle) + dy * Math.cos(angle),
    }
  }

  function mirrorPoint(p: Point, center: Point, angle: number): Point {
    const dx = p.x - center.x
    const dy = p.y - center.y
    const cos2 = Math.cos(2 * angle)
    const sin2 = Math.sin(2 * angle)
    return {
      x: center.x + dx * cos2 + dy * sin2,
      y: center.y + dx * sin2 - dy * cos2,
    }
  }

  function getTransforms(config: SymmetryConfig): Array<(p: Point) => Point> {
    const angles = getFoldAngles(config.fold)
    const transforms: Array<(p: Point) => Point> = []

    for (const angle of angles) {
      transforms.push((p: Point) => rotatePoint(p, config.center, angle))
      transforms.push((p: Point) => mirrorPoint(p, config.center, angle))
    }

    return transforms
  }

  function drawFoldLines(
    ctx: CanvasRenderingContext2D,
    config: SymmetryConfig,
  ) {
    const angles = getFoldAngles(config.fold)
    ctx.save()
    ctx.setLineDash([8, 4])
    ctx.strokeStyle = 'rgba(212, 168, 67, 0.35)'
    ctx.lineWidth = 1

    for (const angle of angles) {
      const len = config.size * 0.72
      ctx.beginPath()
      ctx.moveTo(
        config.center.x - Math.cos(angle) * len,
        config.center.y - Math.sin(angle) * len,
      )
      ctx.lineTo(
        config.center.x + Math.cos(angle) * len,
        config.center.y + Math.sin(angle) * len,
      )
      ctx.stroke()
    }
    ctx.restore()
  }

  function generateSectorMask(
    ctx: CanvasRenderingContext2D,
    config: SymmetryConfig,
    sectorIndex: number,
  ) {
    const angleStep = (Math.PI * 2) / config.fold
    const startAngle = angleStep * sectorIndex
    const endAngle = startAngle + angleStep
    const radius = config.size

    ctx.beginPath()
    ctx.moveTo(config.center.x, config.center.y)
    ctx.arc(config.center.x, config.center.y, radius, startAngle, endAngle)
    ctx.closePath()
  }

  return {
    getFoldAngles,
    rotatePoint,
    mirrorPoint,
    getTransforms,
    drawFoldLines,
    generateSectorMask,
  }
}
