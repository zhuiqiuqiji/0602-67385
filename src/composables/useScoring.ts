import type { Stroke, Point } from './useCanvasEngine'
import type { FoldMode } from './useSymmetry'

export interface ScoreResult {
  completeness: number
  aesthetics: number
  overall: number
  stars: number
  comment: string
}

export function useScoring() {
  function calculateCutRatio(strokes: Stroke[], canvasSize: number, fold: FoldMode): number {
    if (strokes.length === 0) return 0

    const tempCanvas = document.createElement('canvas')
    tempCanvas.width = canvasSize
    tempCanvas.height = canvasSize
    const tempCtx = tempCanvas.getContext('2d')!

    tempCtx.fillStyle = '#C41A1A'
    tempCtx.fillRect(0, 0, canvasSize, canvasSize)

    tempCtx.globalCompositeOperation = 'destination-out'

    for (const stroke of strokes) {
      if (stroke.tool !== 'brush') continue
      if (stroke.points.length < 2) continue

      tempCtx.beginPath()
      tempCtx.lineWidth = stroke.lineWidth * 4
      tempCtx.lineCap = 'round'
      tempCtx.lineJoin = 'round'
      tempCtx.strokeStyle = 'rgba(0,0,0,1)'

      tempCtx.moveTo(stroke.points[0].x, stroke.points[0].y)
      for (let i = 1; i < stroke.points.length; i++) {
        tempCtx.lineTo(stroke.points[i].x, stroke.points[i].y)
      }
      tempCtx.stroke()
    }

    const imageData = tempCtx.getImageData(0, 0, canvasSize, canvasSize)
    let cutPixels = 0
    let totalPixels = 0

    for (let i = 0; i < imageData.data.length; i += 4) {
      totalPixels++
      if (imageData.data[i + 3] === 0) {
        cutPixels++
      }
    }

    return cutPixels / totalPixels
  }

  function calculatePathContinuity(strokes: Stroke[]): number {
    if (strokes.length === 0) return 0

    const brushStrokes = strokes.filter(s => s.tool === 'brush')
    if (brushStrokes.length === 0) return 0

    const avgLength = brushStrokes.reduce((sum, s) => sum + s.points.length, 0) / brushStrokes.length
    return Math.min(avgLength / 20, 1)
  }

  function calculateSymmetryDeviation(strokes: Stroke[], center: Point, fold: FoldMode): number {
    if (strokes.length === 0) return 0.5

    const angleStep = (Math.PI * 2) / fold
    const deviation = strokes.reduce((sum, stroke) => {
      if (stroke.points.length < 2) return sum
      const firstPoint = stroke.points[0]
      const dx = firstPoint.x - center.x
      const dy = firstPoint.y - center.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      const angle = Math.atan2(dy, dx)
      const normalizedAngle = ((angle % angleStep) + angleStep) % angleStep
      const sectorCenter = angleStep / 2
      const angleDev = Math.abs(normalizedAngle - sectorCenter) / sectorCenter
      return sum + (1 - angleDev * 0.3)
    }, 0) / strokes.length

    return deviation
  }

  function calculateDistribution(strokes: Stroke[], canvasSize: number): number {
    if (strokes.length === 0) return 0

    const gridSize = 4
    const cellSize = canvasSize / gridSize
    const cells = new Array(gridSize * gridSize).fill(0)

    for (const stroke of strokes) {
      for (const p of stroke.points) {
        const gx = Math.min(Math.floor(p.x / cellSize), gridSize - 1)
        const gy = Math.min(Math.floor(p.y / cellSize), gridSize - 1)
        if (gx >= 0 && gy >= 0) {
          cells[gy * gridSize + gx]++
        }
      }
    }

    const activeCells = cells.filter(c => c > 0).length
    const maxCells = gridSize * gridSize
    return activeCells / maxCells
  }

  function score(
    strokes: Stroke[],
    canvasSize: number,
    fold: FoldMode,
    center: Point,
  ): ScoreResult {
    const cutRatio = calculateCutRatio(strokes, canvasSize, fold)
    const continuity = calculatePathContinuity(strokes)
    const symmetry = calculateSymmetryDeviation(strokes, center, fold)
    const distribution = calculateDistribution(strokes, canvasSize)

    const idealCutRatio = 0.25
    const cutScore = 1 - Math.abs(cutRatio - idealCutRatio) / idealCutRatio
    const clampedCut = Math.max(0, Math.min(1, cutScore))

    const completeness = clampedCut * 0.4 + continuity * 0.3 + distribution * 0.3
    const aesthetics = symmetry * 0.35 + distribution * 0.35 + continuity * 0.15 + clampedCut * 0.15

    const overall = completeness * 0.5 + aesthetics * 0.5
    const stars = Math.max(1, Math.min(5, Math.round(overall * 5)))

    const comments: Record<number, string> = {
      1: '初学乍练，继续加油',
      2: '小有所成，尚需磨练',
      3: '技艺渐精，颇有可观',
      4: '巧手天成，令人赞叹',
      5: '鬼斧神工，浑然天成',
    }

    return {
      completeness: Math.round(completeness * 100),
      aesthetics: Math.round(aesthetics * 100),
      overall: Math.round(overall * 100),
      stars,
      comment: comments[stars],
    }
  }

  return { score }
}
